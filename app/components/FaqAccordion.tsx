"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: "frequency",
    question: "How often am I expected to serve?",
    answer:
      "You set your own pace. Many volunteers serve once or twice a month, while others jump in for specific seasonal events or one-off needs. There is no minimum commitment required to join a shift on the board.",
  },
  {
    id: "experience",
    question: "Do I need prior experience or special training?",
    answer:
      "Not at all! Most teams—like Outreach, Cleaning, and hospitality-style shifts—welcome beginners with simple on-the-spot guidance. For technical teams such as Worship, Sound, or Media, a team lead will gladly pair you up to shadow and learn.",
  },
  {
    id: "cancel",
    question: "What if I need to leave or cancel an enrollment?",
    answer:
      "If your plans change, simply open the event on the Board or in your My Events tab and click the enrolled checkmark button to leave. Your spot immediately reopens so another volunteer can step in.",
  },
  {
    id: "create-delete",
    question: "Who can create or delete events, including custom categories?",
    answer:
      "Any signed-in member can publish a new serving opportunity using the New Event card—either under one of the eight core ministry teams or by selecting “+ New category...” to organize a custom group. To protect community schedules, only the creator of a user-created event can delete it.",
  },
  {
    id: "kids-safety",
    question: "How does Kids ministry prioritize safety?",
    answer:
      "Keeping children safe and parents confident is our top priority. All Kids ministry volunteers complete a brief safety orientation and background check with our Coordinators, follow our two-adult classroom standard, and use secure family check-in tags.",
  },
];

export function FaqAccordion() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  function toggleItem(id: string) {
    setOpenId((prev) => (prev === id ? null : id));
  }

  return (
    <div className="space-y-3">
      {FAQ_ITEMS.map((item) => {
        const isOpen = openId === item.id;
        const buttonId = `faq-trigger-${item.id}`;
        const panelId = `faq-panel-${item.id}`;

        return (
          <div
            key={item.id}
            className={`rounded-[20px] border transition-colors duration-200 ${
              isOpen
                ? "border-[#B5D3C3] bg-[#F2F8F5] shadow-[0_4px_16px_rgba(21,56,41,0.06)]"
                : "border-[#DCEAE2] bg-white/90 hover:border-[#B5D3C3] shadow-[0_2px_10px_rgba(21,56,41,0.03)]"
            }`}
          >
            <button
              id={buttonId}
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => toggleItem(item.id)}
              className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#153829]/30 rounded-[20px]"
            >
              <span className="text-[15px] sm:text-base font-semibold text-[#153829]">
                {item.question}
              </span>
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-200 ${
                  isOpen
                    ? "border-[#153829] bg-[#153829] text-white"
                    : "border-[#CCE3D7] bg-[#F2F8F5] text-[#153829]"
                }`}
                aria-hidden="true"
              >
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${
                    isOpen ? "rotate-180" : "rotate-0"
                  }`}
                />
              </span>
            </button>

            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              className={`grid transition-all duration-300 ease-out ${
                isOpen
                  ? "grid-rows-[1fr] opacity-100"
                  : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <p className="px-5 pb-5 pt-0 text-sm leading-relaxed text-[#4C6B5D] sm:px-6 sm:pb-6">
                  {item.answer}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
