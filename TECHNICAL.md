# Telegram Business API - Technical Details

## Event Handlers

### 1. business_message
Triggers when receiving a new message in the business account.

**Data Structure:**
```javascript
{
  businessConnectionId: "string",
  message: {
    message_id: number,
    chat: { id: number, type: "string" },
    date: number,
    text?: "string",
    photo?: [...],
    video?: {...},
    document?: {...},
    // and other media types
  }
}
```

### 2. edited_business_message  
Triggers when editing a message in the business account.

**Data Structure:**
```javascript
{
  businessConnectionId: "string", 
  editedMessage: {
    message_id: number,
    chat: { id: number, type: "string" },
    date: number,
    edit_date: number,
    text?: "string",
    // updated content
  }
}
```

### 3. deleted_business_message
Triggers when deleting a message from the business account.

**Data Structure:**
```javascript
{
  businessConnectionId: "string",
  deletedBusinessMessage: {
    message_id: number,
    chat: { id: number, type: "string" }
  }
}
```

## Message Storage

Built-in in-memory storage is used for tracking changes:

### Functions:
- **Saving messages** when receiving new ones
- **Auto-cleanup** of messages older than 24 hours
- **Comparison** of old and new text when editing
- **Determining type** of message (text, photo, video, etc.)

### Limitations:
- Storage works only within one session
- Message history is lost when bot restarts
- Only text/caption is stored, media content is not saved

## Logging

All events are logged with details:
- Event type (new/edit/delete)
- Message ID
- Event time  
- Content type
- Processing result

## Notifications

### New Messages
- Content is forwarded with "📩 New Message" prefix
- Original formatting is preserved

### Editing
- Notification with "✏️ Message Edited" prefix
- Shows old text (📜) and new text (📝)
- Shows editing time and original message ID
- If original message not found, shows corresponding note

### Deletion  
- Notification with "🗑️ Message Deleted" prefix
- Shows deletion time and deleted message ID
- Shows chat information
