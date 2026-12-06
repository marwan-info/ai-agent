import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import {
  Bot,
  Menu,
  MessageSquarePlus,
  Paperclip,
  Send,
  Sparkles,
  UserRound,
} from 'lucide-react'

type Message = {
  id: number
  role: 'user' | 'assistant'
  text: string
}

const suggestions = [
  'Show details for ticket 1001',
  'What is the status of ticket 1002?',
  'Check ticket 1003',
]

function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      role: 'assistant',
      text: 'Hello! I can help you check water service tickets. Try asking for ticket 1001.',
    },
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  async function sendMessage(text: string) {
    const trimmed = text.trim()
    if (!trimmed || isLoading) return

    setMessages((current) => [
      ...current,
      { id: Date.now(), role: 'user', text: trimmed },
    ])
    setInput('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/agents/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: trimmed }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to reach the agent')

      setMessages((current) => [
        ...current,
        {
          id: Date.now() + 1,
          role: 'assistant',
          text: data.Reply || 'I could not generate a response.',
        },
      ])
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          id: Date.now() + 1,
          role: 'assistant',
          text:
            error instanceof Error
              ? `Connection error: ${error.message}`
              : 'Connection error. Please try again.',
        },
      ])
    } finally {
      setIsLoading(false)
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    void sendMessage(input)
  }

  function startNewChat() {
    setMessages([
      {
        id: Date.now(),
        role: 'assistant',
        text: 'Hello! I can help you check water service tickets. Try asking for ticket 1001.',
      },
    ])
  }

  return (
    <main className="min-h-screen bg-[#eef3f1] p-0 md:p-4 lg:p-6">
      <div className="mx-auto flex min-h-screen max-w-[1500px] overflow-hidden bg-white md:min-h-[calc(100vh-32px)] md:rounded-[28px] md:border md:border-[#dde6e2] md:shadow-[0_20px_60px_rgba(32,70,59,0.10)]">
        <aside className="hidden w-[245px] shrink-0 flex-col border-r border-[#edf1ef] bg-[#f8faf9] p-4 md:flex">
          <div className="mb-6 flex items-center gap-3 px-2 py-1">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1d5c4a] text-white">
              <Sparkles size={19} />
            </div>
            <div>
              <p className="font-semibold text-[#18212f]">Water AI</p>
              <p className="text-xs text-[#7b8984]">Support agent</p>
            </div>
          </div>

          <button
            type="button"
            onClick={startNewChat}
            className="flex items-center gap-3 rounded-xl border border-[#dfe7e3] bg-white px-4 py-3 text-sm font-medium text-[#35443e] shadow-sm transition hover:border-[#b9cbc4] hover:bg-[#fbfdfc]"
          >
            <MessageSquarePlus size={17} />
            New conversation
          </button>

          <div className="mt-7 px-2">
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9aa6a1]">
              Suggested
            </p>
            <div className="space-y-2">
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => void sendMessage(suggestion)}
                  className="w-full rounded-lg px-2 py-2 text-left text-sm leading-5 text-[#66756f] transition hover:bg-[#edf4f1] hover:text-[#1d5c4a]"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-auto flex items-center gap-3 rounded-xl px-2 py-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e6eeeb] text-[#1d5c4a]">
              <UserRound size={17} />
            </div>
            <div>
              <p className="text-sm font-medium text-[#35443e]">Guest user</p>
              <p className="text-xs text-[#98a49f]">Active now</p>
            </div>
          </div>
        </aside>

        <section className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-[72px] items-center justify-between border-b border-[#edf1ef] px-4 md:px-7">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={startNewChat}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#e5ebe8] text-[#617069] md:hidden"
                aria-label="New conversation"
              >
                <Menu size={18} />
              </button>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#edf5f2] text-[#1d5c4a]">
                <Bot size={20} />
              </div>
              <div>
                <h1 className="text-sm font-semibold text-[#1d2924] md:text-base">
                  Water Support Assistant
                </h1>
                <div className="mt-0.5 flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#65b790]" />
                  <p className="text-xs text-[#89958f]">Online</p>
                </div>
              </div>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto bg-[#fcfdfc] px-4 py-6 md:px-8 lg:px-12">
            <div className="mx-auto max-w-3xl space-y-6">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex items-end gap-3 ${
                    message.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  {message.role === 'assistant' && (
                    <div className="mb-1 hidden h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#edf5f2] text-[#1d5c4a] sm:flex">
                      <Bot size={16} />
                    </div>
                  )}
                  <div
                    className={`max-w-[82%] rounded-2xl px-4 py-3 text-[15px] leading-6 shadow-sm md:max-w-[72%] ${
                      message.role === 'user'
                        ? 'rounded-br-md bg-[#1d5c4a] text-white'
                        : 'rounded-bl-md border border-[#edf1ef] bg-white text-[#405049]'
                    }`}
                  >
                    {message.text}
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex items-end gap-3">
                  <div className="mb-1 hidden h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#edf5f2] text-[#1d5c4a] sm:flex">
                    <Bot size={16} />
                  </div>
                  <div className="flex h-12 items-center gap-1.5 rounded-2xl rounded-bl-md border border-[#edf1ef] bg-white px-4 shadow-sm">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-[#9fb1aa]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-[#9fb1aa] [animation-delay:150ms]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-[#9fb1aa] [animation-delay:300ms]" />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </div>

          <div className="border-t border-[#edf1ef] bg-white px-4 py-4 md:px-8">
            <form
              onSubmit={handleSubmit}
              className="mx-auto flex max-w-3xl items-end gap-2 rounded-2xl border border-[#dae5e0] bg-[#fdfefd] p-2 shadow-[0_8px_24px_rgba(40,75,64,0.07)] focus-within:border-[#9ab9ae]"
            >
              <button
                type="button"
                className="mb-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#91a09a] transition hover:bg-[#edf3f0] hover:text-[#1d5c4a]"
                aria-label="Attach file"
              >
                <Paperclip size={18} />
              </button>
              <textarea
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey) {
                    event.preventDefault()
                    void sendMessage(input)
                  }
                }}
                rows={1}
                placeholder="Ask about a ticket..."
                className="max-h-32 min-h-10 flex-1 resize-none border-0 bg-transparent px-1 py-2 text-sm text-[#26332e] outline-none placeholder:text-[#a1aca7]"
              />
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className="mb-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1d5c4a] text-white shadow-sm transition hover:bg-[#164b3c] disabled:cursor-not-allowed disabled:bg-[#bdc9c5]"
                aria-label="Send message"
              >
                <Send size={17} />
              </button>
            </form>
            <p className="mt-2 text-center text-[11px] text-[#a1aaa6]">
              AI can make mistakes. Verify important ticket information.
            </p>
          </div>
        </section>
      </div>
    </main>
  )
}

export default App
