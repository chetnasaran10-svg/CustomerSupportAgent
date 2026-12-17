
import os
import re
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from dotenv import load_dotenv
from hindsight_client import Hindsight
# Load environment variables
load_dotenv()

app = FastAPI(
    title="Customer Support Memory Agent"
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

    try:
        # Store customer message in Hindsight
        hindsight.retain(
            bank_id=BANK_ID,
            content=(
                f"Customer ID: {data.customer_id}\n"
                f"Customer message: {data.message}"
            ),
            context="Customer support conversation"
        )

        # Retrieve previous memories
        memories = hindsight.recall(
            bank_id=BANK_ID,
            query=f"Previous support history for customer {data.customer_id}"
        )

        # Filter memories for this customer
        previous_memories = [
            item.text
            for item in memories.results
            if re.search(
                rf"\b{re.escape(data.customer_id)}\b",
                item.text,
                re.IGNORECASE
            )
        ]

        return {
            "customer_id": data.customer_id,
            "customer_message": data.message,
            "previous_memories": previous_memories,
            "reply": "Your message has been received successfully!"
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail="Memory service error. Please check backend logs."
        )
