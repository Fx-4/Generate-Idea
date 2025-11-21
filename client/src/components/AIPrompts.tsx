import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Code2, Copy, Check, Sparkles, X } from 'lucide-react';
import type { Project } from '../types/index';

interface AIPromptsProps {
  project: Project;
}

export default function AIPrompts({ project }: AIPromptsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState<string | null>(null);

  const techStackStr = project.tech_stacks
    ?.map((ts) => `${ts.frontend || ''} ${ts.backend || ''} ${ts.database || ''}`.trim())
    .filter(Boolean)
    .join(' or ') || 'modern web technologies';

  const prompts = {
    cursor: {
      name: 'Cursor AI',
      color: 'from-blue-500 to-cyan-500',
      prompt: `I want to build: ${project.title}

Description: ${project.description}

Tech Stack: ${techStackStr}
Difficulty: ${project.difficulty}
Time Estimate: ${project.time_estimate}

Please help me:
1. Set up the project structure
2. Create a step-by-step implementation plan
3. Identify key components and their responsibilities
4. Suggest best practices for this tech stack
5. Help me implement the core features

Let's start with the project setup and folder structure.`,
    },
    windsurf: {
      name: 'Windsurf',
      color: 'from-purple-500 to-pink-500',
      prompt: `Project: ${project.title}

📝 Description: ${project.description}

🛠 Tech Stack: ${techStackStr}
📊 Difficulty: ${project.difficulty}
⏱ Time: ${project.time_estimate}
💰 Monetization: ${project.monetization_tip || 'TBD'}

Help me build this project using best practices. I need:
- Complete project architecture
- Code for main features
- Error handling and validation
- Testing strategy
- Deployment recommendations

Start by creating the initial project structure and configuration files.`,
    },
    claude: {
      name: 'Claude',
      color: 'from-orange-500 to-red-500',
      prompt: `I'm planning to build: "${project.title}"

Project Details:
- Description: ${project.description}
- Tech Stack: ${techStackStr}
- Difficulty Level: ${project.difficulty}
- Estimated Time: ${project.time_estimate}
- Portfolio Score: ${project.portfolio_score}/10

Could you help me with:
1. A detailed implementation roadmap
2. Architecture and design patterns to use
3. Breaking down the project into manageable tasks
4. Code examples for core functionality
5. Common pitfalls to avoid
6. Testing and deployment strategy

Let's approach this systematically. Where should we start?`,
    },
    chatgpt: {
      name: 'ChatGPT',
      color: 'from-green-500 to-emerald-500',
      prompt: `Help me build: ${project.title}

Project Overview:
${project.description}

Technical Requirements:
- Stack: ${techStackStr}
- Level: ${project.difficulty}
- Timeline: ${project.time_estimate}

I need comprehensive guidance including:
1. Project setup and configuration
2. Step-by-step implementation guide
3. Code snippets for key features
4. Best practices and design patterns
5. Error handling and edge cases
6. Testing approach
7. Deployment checklist

Let's start with creating the project foundation. What files and folders should I create first?`,
    },
    copilot: {
      name: 'GitHub Copilot',
      color: 'from-gray-700 to-gray-900',
      prompt: `// Project: ${project.title}
// Description: ${project.description}
// Tech: ${techStackStr}
// Difficulty: ${project.difficulty}

/*
TODO: Build this project with the following structure:
1. Setup project with ${techStackStr}
2. Implement core features
3. Add error handling
4. Write tests
5. Deploy

Start with: Create main application structure
*/

// Let's begin by setting up the project configuration and main files`,
    },
    codeium: {
      name: 'Codeium',
      color: 'from-teal-500 to-cyan-600',
      prompt: `Project Name: ${project.title}

Description: ${project.description}

Tech Stack: ${techStackStr}
Difficulty: ${project.difficulty}
Portfolio Impact: ${project.portfolio_score}/10

Please help me:
- Setup the development environment
- Create the project boilerplate
- Implement main features step by step
- Add proper error handling
- Write clean, maintainable code
- Ensure best practices

Guide me through each step of building this project.`,
    },
  };

  const copyPrompt = (tool: string, prompt: string) => {
    navigator.clipboard.writeText(prompt);
    setCopiedPrompt(tool);
    setTimeout(() => setCopiedPrompt(null), 2000);
  };

  return (
    <>
      {/* Trigger Button */}
      <motion.button
        onClick={() => setIsOpen(true)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-secondary to-secondary/80 text-secondary-foreground font-medium shadow-lg hover:shadow-xl transition-shadow"
      >
        <Code2 className="w-4 h-4" />
        AI Coding Prompts
      </motion.button>

      {/* Modal */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/60 z-50 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
            >
              <div className="bg-card rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="sticky top-0 bg-gradient-to-r from-secondary to-secondary/80 text-secondary-foreground p-6 rounded-t-2xl">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Sparkles className="w-6 h-6" />
                      <div>
                        <h2 className="text-2xl font-bold">AI Coding Prompts</h2>
                        <p className="text-sm text-secondary-foreground/80">Copy and paste to your AI assistant</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setIsOpen(false)}
                      className="hover:bg-foreground/10 p-2 rounded-lg transition-colors"
                    >
                      <X className="w-6 h-6" />
                    </button>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.entries(prompts).map(([key, { name, color, prompt }]) => (
                    <motion.div
                      key={key}
                      whileHover={{ y: -4 }}
                      className={`relative overflow-hidden rounded-xl bg-gradient-to-br ${color} p-6 text-background shadow-lg`}
                    >
                      <div className="absolute inset-0 bg-black/10" />
                      <div className="relative z-10">
                        <h3 className="text-xl font-bold mb-3 flex items-center gap-2">
                          <Code2 className="w-5 h-5" />
                          {name}
                        </h3>
                        <div className="bg-foreground/20 backdrop-blur-sm rounded-lg p-4 mb-4 max-h-40 overflow-y-auto">
                          <pre className="text-xs text-background whitespace-pre-wrap font-mono">
                            {prompt.substring(0, 200)}...
                          </pre>
                        </div>
                        <motion.button
                          onClick={() => copyPrompt(key, prompt)}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className="w-full bg-foreground/20 hover:bg-foreground/30 backdrop-blur-sm px-4 py-2 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                        >
                          {copiedPrompt === key ? (
                            <>
                              <Check className="w-4 h-4" />
                              Copied!
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4" />
                              Copy Full Prompt
                            </>
                          )}
                        </motion.button>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Footer */}
                <div className="p-6 bg-muted/50 rounded-b-2xl border-t border-border">
                  <p className="text-sm text-muted-foreground text-center">
                    💡 Tip: Paste these prompts into your AI coding assistant to get started quickly!
                  </p>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
