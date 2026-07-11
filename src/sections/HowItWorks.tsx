import { motion } from 'framer-motion';
import { 
  Camera, 
  MessageCircle, 
  Handshake, 
  Shield,
  CheckCircle2,
  ArrowRight
} from 'lucide-react';

const steps = [
  {
    icon: Camera,
    title: 'Snap & List',
    description: 'Take photos, set your price, and describe your item. Takes less than 2 minutes to create a listing.',
    color: 'from-blue-500 to-cyan-500',
    features: ['Up to 5 photos', 'Auto-categorization', 'Price suggestions']
  },
  {
    icon: MessageCircle,
    title: 'Connect & Chat',
    description: 'Interested buyers reach out via WhatsApp. Chat, negotiate, and arrange meetups on campus.',
    color: 'from-violet-500 to-purple-500',
    features: ['Direct WhatsApp', 'No middleman', 'Instant notifications']
  },
  {
    icon: Handshake,
    title: 'Meet & Exchange',
    description: 'Meet safely on campus, inspect the item, and complete your transaction in person.',
    color: 'from-emerald-500 to-teal-500',
    features: ['Campus meetup', 'Inspect before buy', 'Cash/UPI accepted']
  }
];

const benefits = [
  { icon: Shield, text: 'Verified listings only' },
  { icon: CheckCircle2, text: 'Manual approval process' },
  { icon: CheckCircle2, text: 'No platform fees' },
  { icon: CheckCircle2, text: 'Hyperlocal within 2km' },
];

export function HowItWorks() {
  return (
    <section id="how" className="py-24 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-accent/5 to-background" />
      
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            How It <span className="gradient-text">Works</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Simple, safe, and easy. Get started in minutes and turn your unused items into cash.
          </p>
        </motion.div>

        {/* Steps */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {steps.map((step, index) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.15 }}
              className="relative group"
            >
              {/* Connector Line */}
              {index < steps.length - 1 && (
                <div className="hidden md:block absolute top-16 left-[60%] w-[80%] h-0.5 bg-gradient-to-r from-border to-transparent" />
              )}

              <div className="relative">
                {/* Step Number */}
                <div className="absolute -top-4 -left-2 w-8 h-8 rounded-full gradient-bg flex items-center justify-center text-white text-sm font-bold z-10">
                  {index + 1}
                </div>

                {/* Card */}
                <div className="pt-8 pb-6 px-6 rounded-2xl bg-card border border-border hover:shadow-xl transition-all duration-300 group-hover:-translate-y-1">
                  {/* Icon */}
                  <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${step.color} flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform`}>
                    <step.icon className="w-8 h-8 text-white" />
                  </div>

                  {/* Content */}
                  <h3 className="text-xl font-bold mb-3">{step.title}</h3>
                  <p className="text-muted-foreground mb-6">
                    {step.description}
                  </p>

                  {/* Features */}
                  <ul className="space-y-2">
                    {step.features.map((feature) => (
                      <li key={feature} className="flex items-center gap-2 text-sm text-muted-foreground">
                        <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Benefits Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5 }}
          className="relative overflow-hidden rounded-2xl gradient-bg p-8 md:p-12"
        >
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute inset-0" style={{
              backgroundImage: `radial-gradient(circle at 2px 2px, white 1px, transparent 0)`,
              backgroundSize: '32px 32px'
            }} />
          </div>

          <div className="relative flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="text-center md:text-left">
              <h3 className="text-2xl md:text-3xl font-bold text-white mb-2">
                Why Choose Campus Clearance?
              </h3>
              <p className="text-white/80">
                The safest way to buy and sell within your campus community
              </p>
            </div>

            <div className="flex flex-wrap justify-center gap-4">
              {benefits.map((benefit, index) => (
                <motion.div
                  key={benefit.text}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.6 + index * 0.1 }}
                  className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur text-white text-sm"
                >
                  <benefit.icon className="w-4 h-4" />
                  {benefit.text}
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.7 }}
          className="text-center mt-12"
        >
          <a 
            href="#browse" 
            className="inline-flex items-center gap-2 text-primary font-medium hover:underline"
          >
            Start browsing items
            <ArrowRight className="w-4 h-4" />
          </a>
        </motion.div>
      </div>
    </section>
  );
}
