import os
import logging
from google import genai
from google.genai import types

logger = logging.getLogger(__name__)

class LLMHandler:
    """
    Handles all LLM interactions using the Google GenAI SDK (google-genai).
    Falls back to static messages when the API key is not configured or the
    API is unavailable.
    """

    MODEL = "gemini-2.0-flash"

    def __init__(self):
        self.api_key = os.getenv("GEMINI_API_KEY")
        if self.api_key and self.api_key != "your_gemini_api_key_here":
            self.client = genai.Client(api_key=self.api_key)
            logger.info(f"LLMHandler initialised with model '{self.MODEL}'.")
        else:
            logger.warning(
                "GEMINI_API_KEY not configured. LLM replies will use static fallbacks. "
                "Set GEMINI_API_KEY in your .env file to enable AI-generated responses."
            )
            self.client = None

    # ------------------------------------------------------------------
    # Internal helper
    # ------------------------------------------------------------------

    def _generate_reply(self, prompt: str, fallback: str) -> str:
        """
        Generate a reply via Gemini or return the static fallback string.
        """
        if not self.client:
            return fallback

        try:
            response = self.client.models.generate_content(
                model=self.MODEL,
                contents=prompt,
                config=types.GenerateContentConfig(
                    max_output_tokens=150,
                    temperature=0.4,
                ),
            )
            text = response.text
            if text:
                return text.strip()
            return fallback
        except Exception as exc:
            logger.error(f"Gemini API error: {exc}")
            return fallback

    # ------------------------------------------------------------------
    # Public reply generators
    # ------------------------------------------------------------------

    def generate_return_reply(self, order_id: str, reason: str, status: str) -> str:
        prompt = (
            "You are a customer service AI for an eCommerce platform. "
            f"An order return has been processed.\n"
            f"Order ID: {order_id}\nReason: {reason}\nStatus: {status}\n\n"
            "Write a brief, professional, and empathetic message to the customer. "
            "If the status is 'approved', confirm the return is accepted. "
            "If the status is 'rejected', politely explain it could not be accepted. "
            "Keep it under 3 sentences."
        )
        fallback = f"Your return request for order {order_id} has been {status}."
        return self._generate_reply(prompt, fallback)

    def generate_complaint_reply(self, complaint_type: str, order_id: str) -> str:
        prompt = (
            "You are a customer service AI for an eCommerce platform. "
            f"A customer submitted a complaint.\n"
            f"Order ID: {order_id}\nComplaint Type: {complaint_type}\n\n"
            "Write an empathetic, professional acknowledgement. "
            "Assure the customer the issue is under review and will be resolved promptly. "
            "Keep it under 3 sentences."
        )
        fallback = (
            f"We have received your complaint regarding order {order_id} ({complaint_type}). "
            "Our team is reviewing it."
        )
        return self._generate_reply(prompt, fallback)

    def generate_cancellation_reply(self, order_id: str, status: str) -> str:
        prompt = (
            "You are a customer service AI for an eCommerce platform. "
            f"A customer requested to cancel their order.\n"
            f"Order ID: {order_id}\nStatus: {status}\n\n"
            "Write a professional confirmation message. "
            "If status is 'approved', confirm the cancellation. "
            "If status is 'rejected', explain the order is likely already shipped. "
            "Keep it under 3 sentences."
        )
        fallback = f"Your cancellation request for order {order_id} has been {status}."
        return self._generate_reply(prompt, fallback)

    def generate_refund_reply(self, order_id: str, amount: float, days: int) -> str:
        prompt = (
            "You are a customer service AI for an eCommerce platform. "
            f"A refund has been processed.\n"
            f"Order ID: {order_id}\nRefund Amount: ${amount}\nEstimated Processing Days: {days}\n\n"
            "Write a professional message informing the customer about their refund timeline. "
            "Keep it under 3 sentences."
        )
        fallback = (
            f"A refund of ${amount} for order {order_id} has been processed "
            f"and should reflect in {days} business days."
        )
        return self._generate_reply(prompt, fallback)

    def generate_delivery_reply(self, order_id: str, issue_type: str, new_date: str) -> str:
        prompt = (
            "You are a customer service AI for an eCommerce platform. "
            f"There is a delivery issue.\n"
            f"Order ID: {order_id}\nIssue: {issue_type}\nNew Estimated Date: {new_date}\n\n"
            "Write an empathetic, professional message explaining the delay and providing the new date. "
            "Keep it under 3 sentences."
        )
        fallback = (
            f"We encountered a {issue_type} with your delivery for order {order_id}. "
            f"The new estimated delivery date is {new_date}."
        )
        return self._generate_reply(prompt, fallback)

    def generate_label_reply(self, order_id: str, label_url: str) -> str:
        prompt = (
            "You are a customer service AI for an eCommerce platform. "
            f"A return label has been generated.\n"
            f"Order ID: {order_id}\nLabel URL: {label_url}\n\n"
            "Write a helpful, polite message providing the return label URL and instructions. "
            "Keep it under 3 sentences."
        )
        fallback = (
            f"Your return label for order {order_id} is ready: {label_url}. "
            "Please print and attach it to your package."
        )
        return self._generate_reply(prompt, fallback)
