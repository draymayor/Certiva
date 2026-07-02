"use client";
import React from "react";
import { motion } from "framer-motion";

// TESTIMONIALS - Hidden until real user reviews are collected
// (see app/(public)/page.tsx). Avatar URLs below are commented out
// since they point to randomuser.me placeholder images.
const testimonials = [
  {
    text: "I used to upload my passport to every freelance platform I joined. With Certiva, I verified once and now just share my IRN. Complete peace of mind.",
    // image: "https://randomuser.me/api/portraits/women/1.jpg",
    image: "",
    name: "Sarah Mitchell",
    role: "Freelance Designer",
  },
  {
    text: "Getting our BRN took less than 48 hours. Now when we pitch to enterprise clients, we share our credential number and they can verify us instantly.",
    // image: "https://randomuser.me/api/portraits/men/2.jpg",
    image: "",
    name: "James Carter",
    role: "CEO, Mensah Logistics",
  },
  {
    text: "As a marketplace operator, we required all sellers to get TMV verified. Disputes dropped significantly because buyers trust verified merchants.",
    // image: "https://randomuser.me/api/portraits/women/3.jpg",
    image: "",
    name: "Rachel Thompson",
    role: "Marketplace Operations Lead",
  },
  {
    text: "I was skeptical at first but the verification process was straightforward. My IRN is now my digital identity everywhere I work online.",
    // image: "https://randomuser.me/api/portraits/men/4.jpg",
    image: "",
    name: "Daniel Harris",
    role: "Remote Consultant",
  },
  {
    text: "Certiva solved a real problem for us. We no longer ask customers to upload documents — we just ask for their credential number.",
    // image: "https://randomuser.me/api/portraits/women/5.jpg",
    image: "",
    name: "Emily Watson",
    role: "Product Manager",
  },
  {
    text: "The certificate looks incredibly professional. I attach my IRN to every proposal I send and clients immediately feel more confident working with me.",
    // image: "https://randomuser.me/api/portraits/women/6.jpg",
    image: "",
    name: "Laura Bennett",
    role: "Independent Contractor",
  },
  {
    text: "We integrated Certiva credential checks into our onboarding flow. Verified users convert at a much higher rate than unverified ones.",
    // image: "https://randomuser.me/api/portraits/men/7.jpg",
    image: "",
    name: "Michael Andrews",
    role: "Growth Lead",
  },
  {
    text: "My TMV credential has opened doors I didn't expect. International buyers trust me now because they can verify my merchant status independently.",
    // image: "https://randomuser.me/api/portraits/women/8.jpg",
    image: "",
    name: "Charlotte Evans",
    role: "E-commerce Merchant",
  },
  {
    text: "The public registry is genius. Anyone can verify my credential without me having to send documents back and forth. It saves so much time.",
    // image: "https://randomuser.me/api/portraits/men/9.jpg",
    image: "",
    name: "Oliver Stevens",
    role: "Business Owner",
  },
];

export const TestimonialsColumn = (props: {
  className?: string;
  testimonials: typeof testimonials;
  duration?: number;
}) => {
  return (
    <div className={props.className}>
      <motion.div
        animate={{ translateY: "-50%" }}
        transition={{
          duration: props.duration || 10,
          repeat: Infinity,
          ease: "linear",
          repeatType: "loop",
        }}
        className="flex flex-col gap-6 pb-6"
      >
        {[...new Array(2).fill(0).map((_, index) => (
          <React.Fragment key={index}>
            {props.testimonials.map(({ text, image, name, role }, i) => (
              <div
                className="p-6 rounded-2xl border border-[#E5E7EB] bg-white max-w-xs w-full"
                style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)" }}
                key={i}
              >
                <p className="text-[#4B5563] text-sm leading-relaxed">
                  &ldquo;{text}&rdquo;
                </p>
                <div className="flex items-center gap-3 mt-5">
                  <img
                    width={40}
                    height={40}
                    src={image}
                    alt={name}
                    className="h-10 w-10 rounded-full object-cover"
                  />
                  <div className="flex flex-col">
                    <div className="font-semibold text-[#334155] text-sm leading-5">
                      {name}
                    </div>
                    <div className="text-[#9CA3AF] text-xs leading-5">
                      {role}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </React.Fragment>
        ))]}
      </motion.div>
    </div>
  );
};

export { testimonials };
