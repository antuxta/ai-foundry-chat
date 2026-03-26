# Azure AI Foundry Chat

A React/TypeScript chat interface for interacting with Azure AI Foundry agents.

## Features

- 💬 Real-time chat with Azure AI Foundry agents
- 🧵 Thread-based conversations with persistent context
- ⚡ Built with Vite + React + TypeScript
- 🎨 Clean, modern UI with smooth animations

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   
   Copy `.env.example` to `.env` and fill in your Azure AI Foundry credentials:
   ```bash
   cp .env.example .env
   ```

   Edit `.env` with your values:
   ```
   VITE_AZURE_AI_ENDPOINT=https://your-resource.services.ai.azure.com/api/projects/your-project
   VITE_AZURE_AI_API_KEY=your-api-key
   VITE_AZURE_AI_AGENT_ID=your-agent-id
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

## Getting Your Azure AI Foundry Credentials

### Endpoint
Your endpoint is the Azure AI Foundry project URL. It looks like:
```
https://<resource-name>.services.ai.azure.com/api/projects/<project-name>
```

### API Key
1. Go to Azure Portal → your AI Foundry resource
2. Navigate to "Keys and Endpoint"
3. Copy one of the keys

### Agent ID
1. Go to Azure AI Foundry Studio
2. Open your project
3. Navigate to Agents → select your agent
4. Copy the Agent ID from the details panel

## Project Structure

```
src/
├── components/
│   ├── Chat.tsx           # Main chat container
│   ├── ChatMessage.tsx    # Individual message display
│   ├── ChatInput.tsx      # Message input form
│   └── ConfigWarning.tsx  # Environment config warning
├── services/
│   └── azureAgent.ts      # Azure AI Foundry API client
├── types/
│   └── chat.ts            # TypeScript interfaces
├── App.tsx
└── main.tsx
```

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Security Note

⚠️ **Important:** This frontend-only implementation exposes your API key in the browser. For production use, you should:
1. Create a backend API to proxy requests to Azure AI Foundry
2. Store credentials securely on the server
3. Implement proper authentication for your users

## License

MIT
