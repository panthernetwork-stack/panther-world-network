import React, { useState } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  FileText, Shield, AlertTriangle, Users, CreditCard, 
  Radio, Ban, Copyright, Lock, ChevronDown, ChevronRight,
  Gavel, Heart, Eye, Baby
} from "lucide-react";

const SECTIONS = [
  {
    id: "acceptance",
    icon: FileText,
    title: "1. Acceptance of Terms",
    content: [
      "Welcome to Panther World Network (\"PWN,\" \"we,\" \"us,\" or \"our\"). By creating an account, accessing, or using our live-streaming platform, mobile application, and related services (collectively, the \"Services\"), you agree to be bound by these Terms of Service and all applicable laws and regulations.",
      "If you do not agree with any part of these Terms, you must not use the Services. Your continued use of the Services constitutes your acceptance of any updates or modifications to these Terms.",
      "These Terms apply to all users of the Services, including viewers, performers, broadcasters, and content creators."
    ]
  },
  {
    id: "eligibility",
    icon: Baby,
    title: "2. Eligibility and Age Requirements",
    content: [
      "You must be at least 18 years of age (or the age of majority in your jurisdiction) to create an account and use the Services. By registering, you represent and warrant that you are at least 18 years old and legally capable of entering into binding contracts.",
      "PWN does not knowingly collect personal information from anyone under 18. If we become aware that a minor has registered or provided personal information, we will take steps to delete that information and terminate the account.",
      "Performers and broadcasters must additionally verify their identity and age through our verification process before going live or receiving virtual gifts or monetary compensation."
    ]
  },
  {
    id: "accounts",
    icon: Users,
    title: "3. User Accounts",
    content: [
      "You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. You agree to notify us immediately of any unauthorized use of your account.",
      "You may not create an account using a false identity or information, or on behalf of someone other than yourself. One person may not maintain multiple accounts.",
      "Accounts are non-transferable. You may not sell, assign, or transfer your account, followers, virtual currency, or any associated rights to any third party.",
      "PWN reserves the right to suspend or terminate accounts that violate these Terms or that we believe, in our sole discretion, are engaged in fraudulent or harmful activity."
    ]
  },
  {
    id: "conduct",
    icon: Shield,
    title: "4. User Conduct and Community Guidelines",
    content: [
      "You agree not to use the Services to upload, stream, post, transmit, or otherwise make available any content that:",
      "• Is sexually explicit, pornographic, or depicts nudity or sexual acts, including adult content performed live;",
      "• Contains violence, gore, or graphic depictions of physical harm to persons or animals;",
      "• Promotes terrorism, extremism, or incites violence against any person or group;",
      "• Constitutes harassment, bullying, hate speech, or discrimination based on race, ethnicity, religion, gender, sexual orientation, disability, or nationality;",
      "• Involves minors in any inappropriate or exploitative manner;",
      "• Facilitates, promotes, or encourages illegal activities, including drug use, weapons trafficking, or prostitution;",
      "• Contains false, misleading, or deceptive information, or impersonates another person or entity;",
      "• Violates the intellectual property rights, privacy rights, or other proprietary rights of any party;",
      "• Contains malware, spyware, or any other malicious code designed to harm or disrupt the Services.",
      "Live-streaming performances must comply with all applicable laws. Performers are solely responsible for the content they broadcast and the interactions they have with viewers.",
      "PWN employs moderation tools and reserves the right to monitor, review, remove, or block any content or user that violates these guidelines without prior notice."
    ]
  },
  {
    id: "virtual-currency",
    icon: CreditCard,
    title: "5. Virtual Currency, Coins, and Tokens",
    content: [
      "PWN offers a virtual currency system (\"Coins\" and \"PWN Tokens\") that may be purchased with real money and used within the Services to send virtual gifts to performers, subscribe to channels, or access premium content.",
      "Virtual currency has no monetary value, is not currency, and is not redeemable for cash unless expressly stated in a specific withdrawal program for verified performers. Coins and Tokens are non-refundable, non-transferable, and have no expiration unless required by law.",
      "All purchases of virtual currency are final. Refunds will only be issued where required by applicable law or at PWN's sole discretion in cases of demonstrated technical error.",
      "Performers who receive virtual gifts may be eligible to convert earned coins to monetary compensation through our withdrawal program, subject to verification, minimum thresholds, and applicable payout fees. PWN reserves the right to adjust conversion rates, fees, and payout schedules at any time.",
      "You may not use automated systems, scripts, bots, or exploits to generate, multiply, or manipulate virtual currency. Any suspected fraud will result in immediate account suspension and forfeiture of virtual balances.",
      "PWN is not liable for any loss of virtual currency due to user error, account compromise, or unauthorized transactions. Users are encouraged to safeguard their accounts."
    ]
  },
  {
    id: "live-streaming",
    icon: Radio,
    title: "6. Live Streaming and Content Licensing",
    content: [
      "By broadcasting live content on PWN, you grant PWN a worldwide, non-exclusive, royalty-free, sublicensable, and transferable license to host, store, use, display, reproduce, modify, adapt, publish, translate, distribute, and stream your content for the purpose of operating, promoting, and improving the Services.",
      "You retain all ownership rights to your content. You represent and warrant that you have all necessary rights, licenses, and permissions to broadcast your content and that it does not infringe on the rights of any third party.",
      "Performers are responsible for obtaining any necessary licenses for music, artwork, or other copyrighted material used during live streams. Unauthorized use of copyrighted material may result in content removal and account penalties.",
      "PWN does not claim ownership of your content but may use it as described in these Terms. You may delete your content at any time, though copies may persist in backups for a limited period.",
      "Screen recording, capturing, or redistributing live streams without the express permission of PWN and the performer is strictly prohibited. We employ technical measures to detect and prevent unauthorized recording."
    ]
  },
  {
    id: "prohibited",
    icon: Ban,
    title: "7. Prohibited Activities",
    content: [
      "In addition to the conduct guidelines above, you agree not to:",
      "• Use the Services for any commercial purpose without prior authorization from PWN;",
      "• Attempt to reverse engineer, decompile, disassemble, or otherwise attempt to derive the source code of the Services;",
      "• Interfere with or disrupt the Services, servers, or networks connected to the Services, including by transmitting viruses or overloaded data;",
      "• Scrape, crawl, or use automated tools to extract data from the Services without permission;",
      "• Circumvent any security or access control measures of the Services;",
      "• Encourage or induce any third party to engage in any of the prohibited activities above.",
      "Violations may result in immediate account termination, forfeiture of virtual currency, and legal action where appropriate."
    ]
  },
  {
    id: "disclaimers",
    icon: AlertTriangle,
    title: "8. Disclaimers of Warranties and Liability",
    content: [
      "THE SERVICES ARE PROVIDED \"AS IS\" AND \"AS AVAILABLE\" WITHOUT WARRANTIES OF ANY KIND, WHETHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT.",
      "PWN DOES NOT WARRANT THAT THE SERVICES WILL BE UNINTERRUPTED, ERROR-FREE, SECURE, OR THAT DEFECTS WILL BE CORRECTED. PWN DOES NOT WARRANT THAT ANY CONTENT, INFORMATION, OR MATERIALS AVAILABLE THROUGH THE SERVICES ARE ACCURATE, RELIABLE, OR COMPLETE.",
      "PWN DOES NOT CONTROL, ENDORSE, OR TAKE RESPONSIBILITY FOR THE CONTENT, CONDUCT, OR STATEMENTS OF USERS, PERFORMERS, OR THIRD PARTIES ON THE PLATFORM. USER-GENERATED AND LIVE CONTENT IS THE SOLE RESPONSIBILITY OF THE PERSON FROM WHOM IT ORIGINATED.",
      "TO THE FULLEST EXTENT PERMITTED BY APPLICABLE LAW, PWN, ITS OFFICERS, DIRECTORS, EMPLOYEES, AND AFFILIATES SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, INCLUDING BUT NOT LIMITED TO LOSS OF PROFITS, DATA, REPUTATION, OR GOODWILL, ARISING OUT OF OR RELATED TO YOUR USE OF OR INABILITY TO USE THE SERVICES.",
      "PWN IS NOT LIABLE FOR ANY INTERACTIONS BETWEEN USERS, INCLUDING BUT NOT LIMITED TO DISPUTES OVER VIRTUAL GIFTS, FINANCIAL TRANSACTIONS, OR OFF-PLATFORM CONDUCT. USERS INTERACT AT THEIR OWN RISK.",
      "YOU ASSUME ALL RISK ASSOCIATED WITH THE SERVICES, INCLUDING BUT NOT LIMITED TO FINANCIAL RISK RELATED TO VIRTUAL CURRENCY PURCHASES AND THE RISK THAT LIVE CONTENT MAY BE OFFENSIVE, INAPPROPRIATE, OR INACCURATE.",
      "SOME JURISDICTIONS DO NOT ALLOW THE EXCLUSION OF CERTAIN WARRANTIES OR LIMITATIONS OF LIABILITY, SO SOME OF THE ABOVE LIMITATIONS MAY NOT APPLY TO YOU."
    ]
  },
  {
    id: "privacy",
    icon: Lock,
    title: "9. Privacy and Data Protection",
    content: [
      "Your use of the Services is also governed by our Privacy Policy, which describes how we collect, use, store, and protect your personal information. By using the Services, you consent to the data practices described in our Privacy Policy.",
      "PWN collects personal information including but not limited to your name, email address, profile image, payment information (processed by our payment provider), and usage data to operate and improve the Services.",
      "We do not sell your personal information to third parties. We may share information with service providers, law enforcement when required by law, and in connection with a business transfer.",
      "Performers who participate in monetization programs may be required to provide additional identity and tax information for compliance purposes."
    ]
  },
  {
    id: "ip",
    icon: Copyright,
    title: "10. Intellectual Property and DMCA",
    content: [
      "The Services, including the PWN name, logo, software, design, and all associated intellectual property, are owned by PWN and protected by copyright, trademark, and other laws.",
      "You may not use the PWN trademarks, logos, or branding without prior written consent. You may not copy, modify, distribute, or create derivative works of the Services without authorization.",
      "PWN respects the intellectual property rights of others. If you believe that your copyrighted work has been copied or used in a way that constitutes infringement, you may submit a DMCA takedown notice to our designated copyright agent.",
      "Upon receiving a valid takedown notice, PWN will remove or disable access to the allegedly infringing material and may terminate the accounts of repeat infringers."
    ]
  },
  {
    id: "termination",
    icon: Gavel,
    title: "11. Account Suspension and Termination",
    content: [
      "You may delete your account at any time through the app settings. Upon deletion, your profile and content will be removed, though certain data may be retained as required by law or for legitimate business purposes.",
      "PWN reserves the right to suspend, restrict, or terminate your account and access to the Services at any time, with or without cause and with or without notice, if we believe you have violated these Terms or applicable law.",
      "Upon termination, your right to use the Services ceases immediately. Virtual currency balances, gifts, and earnings may be forfeited in cases of Terms violations.",
      "PWN may also terminate or suspend accounts to comply with legal obligations, protect the safety of users, or address technical or security concerns."
    ]
  },
  {
    id: "modifications",
    icon: Eye,
    title: "12. Modifications to Terms and Services",
    content: [
      "PWN reserves the right to modify these Terms at any time. We will notify users of material changes through the Services or via email. Your continued use of the Services after any changes constitutes your acceptance of the revised Terms.",
      "PWN may also update, modify, or discontinue features of the Services at any time without prior notice. We are not liable to you or any third party for any such modifications or discontinuation.",
      "It is your responsibility to review these Terms periodically. The \"Last Updated\" date at the bottom of this page indicates when the Terms were last revised."
    ]
  },
  {
    id: "law",
    icon: Gavel,
    title: "13. Governing Law and Dispute Resolution",
    content: [
      "These Terms shall be governed by and construed in accordance with applicable federal and state laws, without regard to conflict of law principles.",
      "Any dispute arising out of or relating to these Terms or the Services shall first be attempted to be resolved through informal negotiation. If the dispute cannot be resolved within 30 days, it shall be submitted to binding arbitration, and you waive the right to participate in a class action lawsuit or class-wide arbitration.",
      "You agree that PWN is not liable for any claims arising from your use of the Services that are filed more than one (1) year after the cause of action arose.",
      "If any provision of these Terms is found to be unenforceable, the remaining provisions shall continue in full force and effect."
    ]
  },
  {
    id: "contact",
    icon: Heart,
    title: "14. Contact Information",
    content: [
      "If you have any questions, concerns, or requests regarding these Terms of Service or the Services, please contact us through our Contact page.",
      "For copyright or DMCA-related inquiries, please include \"DMCA\" in the subject line of your request.",
      "For privacy-related inquiries, please include \"Privacy\" in the subject line of your request.",
      "PWN is committed to maintaining a safe, respectful, and legally compliant platform for all users."
    ]
  }
];

function Section({ section, isOpen, onToggle }) {
  const Icon = section.icon;
  return (
    <Card className={`bg-black/40 border-white/10 overflow-hidden ${isOpen ? "border-red-500/30" : ""}`}>
      <button
        onClick={onToggle}
        className="w-full flex items-center gap-4 p-5 text-left hover:bg-white/5 transition-colors"
      >
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
          isOpen ? "bg-blue-600 text-white" : "bg-white/5 text-gray-400"
        }`}>
          <Icon className="w-5 h-5" />
        </div>
        <h2 className="text-white font-bold text-base sm:text-lg flex-1">{section.title}</h2>
        {isOpen ? <ChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0" /> : <ChevronRight className="w-5 h-5 text-gray-400 flex-shrink-0" />}
      </button>
      {isOpen && (
        <div className="px-5 pb-5 pl-[4.5rem] space-y-3">
          {section.content.map((paragraph, idx) => (
            <p key={idx} className="text-gray-300 text-sm leading-relaxed">{paragraph}</p>
          ))}
        </div>
      )}
    </Card>
  );
}

export default function TermsOfService() {
  const [openSection, setOpenSection] = useState("acceptance");

  return (
    <div className="min-h-screen bg-[#0F0F0F] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-xl mb-6">
            <FileText className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl sm:text-5xl font-black text-white uppercase tracking-tight mb-3">
            Terms of Service
          </h1>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Please read these terms carefully before using Panther World Network.
          </p>
          <p className="text-gray-600 text-sm mt-4">Last Updated: June 24, 2026</p>
        </div>

        {/* Quick Navigation */}
        <Card className="bg-black/40 border-white/10 p-6 mb-8">
          <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold mb-3">Quick Navigation</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5">
            {SECTIONS.map((s) => (
              <button
                key={s.id}
                onClick={() => {
                  setOpenSection(s.id);
                  document.getElementById(s.id)?.scrollIntoView({ behavior: "smooth", block: "center" });
                }}
                className="text-left text-sm text-gray-400 hover:text-red-400 transition-colors py-0.5"
              >
                {s.title}
              </button>
            ))}
          </div>
        </Card>

        {/* Important Notice */}
        <Card className="bg-blue-600/10 border-blue-600/30 p-6 mb-8">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 text-red-400 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-white font-bold mb-2">Important Notice</h3>
              <p className="text-gray-300 text-sm leading-relaxed">
                By using Panther World Network, you acknowledge that PWN is a live-streaming platform that facilitates user-generated content. We do not control what performers broadcast and are not responsible for the content of live streams. You use the platform at your own risk. Virtual currency purchases are non-refundable. Please stream and interact responsibly.
              </p>
            </div>
          </div>
        </Card>

        {/* Sections */}
        <div className="space-y-3">
          {SECTIONS.map((section) => (
            <div key={section.id} id={section.id}>
              <Section
                section={section}
                isOpen={openSection === section.id}
                onToggle={() => setOpenSection(openSection === section.id ? null : section.id)}
              />
            </div>
          ))}
        </div>

        {/* Footer Actions */}
        <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link to={createPageUrl("Contact")}>
            <Button variant="outline" className="border-white/20 text-white hover:bg-white/10">
              Contact Us with Questions
            </Button>
          </Link>
          <Link to={createPageUrl("Home")}>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white">
              Back to Home
            </Button>
          </Link>
        </div>

        <p className="text-center text-gray-600 text-xs mt-8 max-w-2xl mx-auto">
          These Terms of Service are adapted from industry-standard live-streaming platform terms (including TikTok, Bigo Live, and Live.Me) and are tailored for Panther World Network. They do not constitute legal advice. For specific legal concerns, consult a qualified attorney.
        </p>
      </div>
    </div>
  );
}