
import os
import re

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from dotenv import load_dotenv
from hindsight_client import Hindsight

from llm_engine import generate_support_response
from fastapi.middleware.cors import CORSMiddleware
# Load environment variables
load_dotenv()

app = FastAPI(
    title="Customer Support Memory Agent"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)
# Hindsight connection
hindsight = Hindsight(
    base_url=os.getenv("HINDSIGHT_BASE_URL"),
    api_key=os.getenv("HINDSIGHT_API_KEY")
)

BANK_ID = os.getenv("HINDSIGHT_BANK_ID")


# Customer message structure
class CustomerMessage(BaseModel):
    customer_id: str
    message: str


# Home API
@app.get("/")
def home():
    return {
        "message": "Customer Support Memory Agent is running!"
    }


# Health API
@app.get("/health")
def health():
    return {
        "status": "healthy"
    }


# Customer chat API
@app.post("/chat")
def chat(data: CustomerMessage):

    # Step 1: Retrieve customer memories
    previous_memories = []
    memory_status = "Memory unavailable"

    try:
        memories = hindsight.recall(
            bank_id=BANK_ID,
            query=f"Previous support history for customer {data.customer_id}"
        )

        previous_memories = [
            item.text
            for item in memories.results
            if re.search(
                rf"\b{re.escape(data.customer_id)}\b",
                item.text,
                re.IGNORECASE
            )
        ]

        memory_status = "Memory retrieved successfully"

    except Exception as e:
        print("HINDSIGHT RECALL ERROR:", repr(e))
        memory_status = "Memory unavailable - Hindsight service error"

    # Step 2: Generate AI response using Groq
    try:
        ai_result = generate_support_response(
            customer_message=data.message,
            customer={"customer_id": data.customer_id},
            conversation_history=previous_memories,
            hindsight_memories=previous_memories
        )

    except Exception as e:
        print("GROQ ERROR:", repr(e))
        raise HTTPException(
            status_code=500,
            detail="AI response generation failed"
        )

    # Step 3: Store customer message and AI response in Hindsight
    try:
        hindsight.retain(
            bank_id=BANK_ID,
            content=(
                f"Customer ID: {data.customer_id}\n"
                f"Customer message: {data.message}\n"
                f"AI response: {ai_result['reply']}\n"
                f"Intent: {ai_result['intent']}\n"
                f"Sentiment: {ai_result['sentiment']}"
            ),
            context="Customer support conversation"
        )

        if memory_status == "Memory retrieved successfully":
            memory_status = "Memory retrieved and conversation stored"

    except Exception as e:
        print("HINDSIGHT RETAIN ERROR:", repr(e))
        memory_status = "Memory unavailable - could not store conversation"

    # Step 4: Return response
    return {
        "customer_id": data.customer_id,
        "customer_message": data.message,
        "reply": ai_result["reply"],
        "intent": ai_result["intent"],
        "sentiment": ai_result["sentiment"],
        "memories_used": ai_result["memories_used"],
        "memory_status": memory_status
    }