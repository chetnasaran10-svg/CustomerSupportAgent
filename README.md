# BloomDesk – Customer Support Memory Agent

An AI-powered customer support system that remembers previous customer conversations and provides personalized responses using Generative AI and long-term memory.

## About the Project

BloomDesk is a Customer Support Memory Agent designed to improve customer support experiences. Unlike traditional chatbots, it can recall previous customer interactions and use that information to generate more relevant responses.

The system uses FastAPI for the backend, Groq for AI-powered response generation, and Hindsight for storing and retrieving long-term customer conversation memories.

## Key Features

- **AI-Powered Responses:** Generates customer support replies using Groq LLM.
- **Long-Term Memory:** Stores previous conversations using Hindsight.
- **Customer History Recall:** Retrieves relevant information from earlier interactions.
- **Intent Detection:** Identifies the purpose of customer messages.
- **Sentiment Analysis:** Detects the sentiment of customer messages.
- **Interactive Dashboard:** Provides a BloomDesk support interface.
- **REST API:** Connects the frontend with the backend.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Python, FastAPI |
| AI Model | Groq – GPT-OSS 120B |
| Memory System | Hindsight |
| API Testing | Swagger UI |
| Version Control | Git and GitHub |

## Project Structure

```text
CustomerSupportAgent/
│
├── backend/
│   ├── main.py
│   ├── llm_engine.py
│   ├── requirements.txt
│   └── .env
│
├── index.html
├── style.css
├── script.js
│
├── .gitignore
└── README.md
```

## How It Works

1. A customer enters a message through the BloomDesk interface.
2. The frontend sends the message to the FastAPI backend.
3. Hindsight retrieves relevant previous customer conversations.
4. Groq processes the current message along with available memory.
5. The AI generates a personalized support response.
6. The conversation is stored in Hindsight for future reference.
7. The response is displayed on the frontend.

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/chetnasaran10-svg/CustomerSupportAgent.git
```

### 2. Open the Project

```bash
cd CustomerSupportAgent
```

### 3. Create and Activate Virtual Environment

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
```

### 4. Install Dependencies

```bash
pip install -r requirements.txt
```

### 5. Configure Environment Variables

Create a `.env` file inside the `backend` folder and add your own API credentials:

```env
HINDSIGHT_BASE_URL=https://api.hindsight.ai
HINDSIGHT_API_KEY=your_hindsight_api_key
HINDSIGHT_BANK_ID=customer-support-memory
GROQ_API_KEY=your_groq_api_key
```

**Important:** Never upload your `.env` file or share API keys publicly.

### 6. Start the Backend Server

From the `backend` directory, run:

```bash
uvicorn main:app --reload --port 8002
```

### 7. Access API Documentation

Open the following URL in your browser:

http://127.0.0.1:8002/docs

### 8. Run the Frontend

Open the project frontend using VS Code Live Server or a local development server.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Checks whether the application is running |
| GET | `/health` | Checks backend health |
| POST | `/chat` | Processes customer messages and returns AI responses |

### Sample Chat Request

```json
{
  "customer_id": "C101",
  "message": "Can you help me with my previous order?"
}
```

### Sample Response

```json
{
  "customer_id": "C101",
  "customer_message": "Can you help me with my previous order?",
  "reply": "AI-generated customer support response",
  "intent": "order inquiry",
  "sentiment": "neutral",
  "memories_used": true,
  "memory_status": "Memory retrieved and conversation stored"
}
```

*The response above is an illustrative example.*

## Future Enhancements

- Customer authentication and personalized accounts.
- Real-time order tracking integration.
- Support ticket management.
- Customer analytics and reporting.
- Multi-customer conversation management.
- Deployment to a cloud platform.

## Team Project

**Project Name:** BloomDesk – Customer Support Memory Agent

**Repository:** https://github.com/chetnasaran10-svg/CustomerSupportAgent

Built as a collaborative project to explore AI-powered customer support, conversational memory, and full-stack development.

---

*BloomDesk – Making Customer Support Smarter with AI and Memory.*