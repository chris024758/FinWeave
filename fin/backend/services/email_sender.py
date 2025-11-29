from typing import Dict
import logging

logger = logging.getLogger(__name__)


def send_email(recipient: str, subject: str, body: str) -> Dict:
    """Stub email sender that logs to console."""
    logger.info("Sending email to %s: %s", recipient, subject)
    logger.debug("Email body:\n%s", body)
    return {"status": "sent", "recipient": recipient, "subject": subject, "body": body}
