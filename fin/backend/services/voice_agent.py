from typing import Dict


def initiate_call(lead_name: str, script: str) -> Dict:
    """Stub voice agent that simply echoes a fake call initiation."""
    return {"status": "initiated", "lead": lead_name, "script": script}
