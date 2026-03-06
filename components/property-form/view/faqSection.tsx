'use client'
import { useState } from "react";
import { Plus, Minus } from "lucide-react";
import { cn } from "@/components/ui/utils";

interface FAQ {
    question: string;
    answer: string;
}

interface FAQSectionProps {
    faqs: FAQ[];
}

export const FAQSection = ({ faqs }: FAQSectionProps) => {
    const [openIndex, setOpenIndex] = useState<number | null>(0);

    return (
        <section className="py-8 border-t border-border animate-fade-in">
            <h2 className="text-xl font-semibold font-display mb-6">FREQUENTLY ASKED QUESTIONS</h2>

            <div className="space-y-3">
                {faqs.map((faq, index) => (
                    <div
                        key={index}
                        className="border border-border rounded-xl overflow-hidden"
                    >
                        <button
                            onClick={() => setOpenIndex(openIndex === index ? null : index)}
                            className="w-full flex items-center justify-between p-4 text-left hover:bg-muted/50 transition-colors"
                        >
                            <span className="font-medium text-foreground pr-4">{faq.question}</span>
                            <div className="flex-shrink-0">
                                {openIndex === index ? (
                                    <Minus className="w-5 h-5 text-primary" />
                                ) : (
                                    <Plus className="w-5 h-5 text-muted-foreground" />
                                )}
                            </div>
                        </button>
                        <div
                            className={cn(
                                "overflow-hidden transition-all duration-300",
                                openIndex === index ? "max-h-96" : "max-h-0"
                            )}
                        >
                            <p className="px-4 pb-4 text-sm text-muted-foreground leading-relaxed">
                                {faq.answer}
                            </p>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
};
