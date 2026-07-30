from datetime import datetime

class NotificationManagerService:
    def format_notification(self, target_id: str, message: str, channel: str = "SMS Alert"):
        """
        Formats simulated customer notifications across SMS, Email, and Push channels.
        """
        prefix = {
            "SMS Alert": "[SMS SENT]",
            "Email Dispatch": "[EMAIL SENT]",
            "App Push": "[PUSH NOTIF SENT]",
        }.get(channel, "[NOTIF]")

        formatted_msg = f"{prefix} {message}"
        
        return {
            "id": f"NTF-{int(datetime.utcnow().timestamp())}",
            "target_id": target_id,
            "channel": channel,
            "message": formatted_msg,
            "sent_at": datetime.utcnow()
        }

notification_manager_instance = NotificationManagerService()
