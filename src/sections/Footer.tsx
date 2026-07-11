import { motion } from 'framer-motion';
import { 
  GraduationCap, 
  Mail, 
  MapPin,
  Instagram,
  Twitter,
  Linkedin,
  Heart
} from 'lucide-react';

const footerLinks = {
  platform: [
    { label: 'Browse Items', href: '#browse' },
    { label: 'List Your Item', href: '#' },
    { label: 'How It Works', href: '#how' },
    { label: 'Pricing', href: '#' },
  ],
  support: [
    { label: 'Help Center', href: '#' },
    { label: 'Safety Tips', href: '#' },
    { label: 'Report Issue', href: '#' },
    { label: 'Contact Us', href: '#' },
  ],
  legal: [
    { label: 'Terms of Service', href: '#' },
    { label: 'Privacy Policy', href: '#' },
    { label: 'Community Guidelines', href: '#' },
  ],
};

const socialLinks = [
  { icon: Instagram, href: '#', label: 'Instagram' },
  { icon: Twitter, href: '#', label: 'Twitter' },
  { icon: Linkedin, href: '#', label: 'LinkedIn' },
];

export function Footer() {
  return (
    <footer className="relative bg-foreground text-background overflow-hidden">
      {/* Top Wave */}
      <div className="absolute top-0 left-0 right-0 h-20 bg-background">
        <svg 
          viewBox="0 0 1440 80" 
          fill="none" 
          className="absolute bottom-0 w-full h-20"
          preserveAspectRatio="none"
        >
          <path 
            d="M0 80V40C240 80 480 0 720 0C960 0 1200 80 1440 40V80H0Z" 
            fill="hsl(var(--foreground))"
          />
        </svg>
      </div>

      <div className="relative pt-32 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-12 mb-12">
            {/* Brand */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="lg:col-span-2"
            >
              <div className="flex items-center gap-2 mb-4">
                <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
                  <GraduationCap className="w-6 h-6 text-white" />
                </div>
                <span className="text-xl font-bold">Campus Clearance</span>
              </div>
              <p className="text-background/70 mb-6 max-w-sm">
                The student marketplace for buying and selling within your campus community. 
                Safe, easy, and made for students.
              </p>
              
              {/* Contact Info */}
              <div className="space-y-3">
                <a 
                  href="mailto:admin@campusclearance.in" 
                  className="flex items-center gap-2 text-background/70 hover:text-background transition-colors"
                >
                  <Mail className="w-4 h-4" />
                  admin@campusclearance.in
                </a>
                <div className="flex items-center gap-2 text-background/70">
                  <MapPin className="w-4 h-4" />
                  Campus Marketplace
                </div>
              </div>
            </motion.div>

            {/* Links */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
            >
              <h4 className="font-semibold mb-4">Platform</h4>
              <ul className="space-y-3">
                {footerLinks.platform.map((link) => (
                  <li key={link.label}>
                    <a 
                      href={link.href}
                      className="text-background/70 hover:text-background transition-colors"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
            >
              <h4 className="font-semibold mb-4">Support</h4>
              <ul className="space-y-3">
                {footerLinks.support.map((link) => (
                  <li key={link.label}>
                    <a 
                      href={link.href}
                      className="text-background/70 hover:text-background transition-colors"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
            >
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-3">
                {footerLinks.legal.map((link) => (
                  <li key={link.label}>
                    <a 
                      href={link.href}
                      className="text-background/70 hover:text-background transition-colors"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>

          {/* Bottom Bar */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
            className="pt-8 border-t border-background/10 flex flex-col sm:flex-row items-center justify-between gap-4"
          >
            <p className="text-sm text-background/60 flex items-center gap-1">
              Made with <Heart className="w-4 h-4 text-rose-500 fill-rose-500" /> for students
            </p>

            {/* Social Links */}
            <div className="flex items-center gap-4">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  className="w-10 h-10 rounded-full bg-background/10 flex items-center justify-center hover:bg-primary transition-colors"
                  aria-label={social.label}
                >
                  <social.icon className="w-5 h-5" />
                </a>
              ))}
            </div>

            <p className="text-sm text-background/60">
              © 2026 Campus Clearance. All rights reserved.
            </p>
          </motion.div>
        </div>
      </div>
    </footer>
  );
}
