"use client";

import { useState, type FormEvent } from "react";
import { Mail, MapPin, Phone } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function Contact() {
    const [name, setName] = useState("");
    const [company, setCompany] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");

    function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
    }

    return (
        <section id="contact" className="bg-slate-50 dark:bg-[#0B1628]">
            <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
                <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                    Let&apos;s Build Better Deliveries Together
                </h2>

                <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600 dark:text-slate-400">
                    Reach out and our team will get back to you about
                    vendor onboarding, rider partnerships or general
                    inquiries.
                </p>

                <div className="mt-12 grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:gap-12">
                    {/* Form */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#111C2E]">
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div className="grid gap-5 sm:grid-cols-2">
                                <div className="space-y-1.5">
                                    <Label htmlFor="contact-name">Name</Label>
                                    <Input
                                        id="contact-name"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="Your full name"
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="contact-company">
                                        Company Name
                                    </Label>
                                    <Input
                                        id="contact-company"
                                        value={company}
                                        onChange={(e) => setCompany(e.target.value)}
                                        placeholder="Your business name"
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="contact-phone">
                                        Phone Number
                                    </Label>
                                    <Input
                                        id="contact-phone"
                                        type="tel"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        placeholder="98XXXXXXXX"
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="contact-email">Email</Label>
                                    <Input
                                        id="contact-email"
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="you@company.com"
                                    />
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="contact-message">Message</Label>
                                <Textarea
                                    id="contact-message"
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    placeholder="Tell us about your delivery needs"
                                    rows={5}
                                />
                            </div>

                            <Button
                                type="submit"
                                size="lg"
                                className="h-11 w-full bg-[#2A6CE7] px-6 font-semibold hover:bg-[#1F5AC9] sm:w-auto"
                            >
                                Send Inquiry
                            </Button>
                        </form>
                    </div>

                    {/* Contact info */}
                    <div className="space-y-6">
                        <div className="flex items-start gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-500/10">
                                <MapPin className="h-5 w-5 text-[#2A6CE7]" />
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                                    Address
                                </p>
                                <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
                                    Kathmandu, Nepal
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-500/10">
                                <Phone className="h-5 w-5 text-[#2A6CE7]" />
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                                    Phone
                                </p>
                                <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
                                    +977 1-4XXXXXX
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-500/10">
                                <Mail className="h-5 w-5 text-[#2A6CE7]" />
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                                    Email
                                </p>
                                <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
                                    hello@motometer.com.np
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
