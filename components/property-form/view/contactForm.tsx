'use client'
import { Phone, MapPin, Building, ChevronDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useState } from "react";
import Image from "next/image";

interface AgentInfo {
    name: string;
    location: string;
    logo?: string;
}

interface ContactFormProps {
    agent: AgentInfo;
    defaultName?: string;
    defaultEmail?: string;
    defaultPhone?: string;
    defaultCity?: string;
}

export const ContactForm = ({
    agent,
    defaultName = "",
    defaultEmail = "",
    defaultPhone = "",
    defaultCity = "",
}: ContactFormProps) => {
    const [formData, setFormData] = useState({
        name: defaultName,
        email: defaultEmail,
        phone: defaultPhone,
        city: defaultCity,
        agreeContact: true,
        interestedLoan: true,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        console.log("Form submitted:", formData);
    };

    return (
        <div className="bg-card rounded-2xl p-6 shadow-card animate-slide-in-right">
            {/* Agent Info */}
            <div className="flex items-center gap-3 pb-6 border-b border-border">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                    {agent.logo ? (
                        <Image
                            src={agent.logo}
                            alt={agent.name}
                            width={32}
                            height={32}
                            className="rounded object-contain"
                            sizes="32px"
                        />
                    ) : (
                        <Building className="w-6 h-6 text-primary" />
                    )}
                </div>
                <div className="flex-1">
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <MapPin className="w-3 h-3" />
                        {agent.location}
                    </div>
                    <p className="font-semibold text-foreground">{agent.name}</p>
                </div>
                <button className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground hover:bg-primary/90 transition-colors">
                    <Phone className="w-5 h-5" />
                </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <p className="text-xs text-muted-foreground uppercase tracking-wider">
                    Please share your contact
                </p>

                <div>
                    <label className="text-sm text-muted-foreground mb-1.5 block">
                        Your Name
                    </label>
                    <Input
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Enter your name"
                        className="h-11"
                    />
                </div>

                <div>
                    <label className="text-sm text-muted-foreground mb-1.5 block">
                        Email Address
                    </label>
                    <Input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="Enter your email"
                        className="h-11"
                    />
                </div>

                <div>
                    <label className="text-sm text-muted-foreground mb-1.5 block">
                        Contact Number
                    </label>
                    <div className="flex gap-2">
                        <div className="flex items-center gap-1 px-3 border border-input rounded-lg bg-background text-sm">
                            +91 <ChevronDown className="w-4 h-4 ml-1" />
                        </div>
                        <Input
                            type="tel"
                            value={formData.phone}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            placeholder="Enter phone number"
                            className="h-11 flex-1"
                        />
                    </div>
                </div>

                <div>
                    <label className="text-sm text-muted-foreground mb-1.5 block">
                        City/Location
                    </label>
                    <div className="relative">
                        <Input
                            value={formData.city}
                            onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                            placeholder="Select city"
                            className="h-11 pr-10"
                        />
                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    </div>
                </div>

                <Button type="submit" className="w-full h-12 btn-primary rounded-full font-semibold uppercase text-sm tracking-wide">
                    Get Contact Details
                </Button>

                <div className="space-y-3 pt-2">
                    <label className="flex items-start gap-3 cursor-pointer">
                        <Checkbox
                            checked={formData.agreeContact}
                            onCheckedChange={(checked) =>
                                setFormData({ ...formData, agreeContact: checked as boolean })
                            }
                            className="mt-0.5"
                        />
                        <span className="text-xs text-muted-foreground leading-relaxed">
                            I agree to be contacted by Homelead and agents via WhatsApp, SMS, phone, email etc
                        </span>
                    </label>
                    <label className="flex items-start gap-3 cursor-pointer">
                        <Checkbox
                            checked={formData.interestedLoan}
                            onCheckedChange={(checked) =>
                                setFormData({ ...formData, interestedLoan: checked as boolean })
                            }
                            className="mt-0.5"
                        />
                        <span className="text-xs text-muted-foreground">
                            I am interested in Home Loans
                        </span>
                    </label>
                </div>
            </form>
        </div>
    );
};
