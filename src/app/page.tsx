import Link from "next/link";
import { Button } from "@/components/ui/button";
import { 
  QrCode, 
  Utensils, 
  Users, 
  BarChart3, 
  Smartphone, 
  ChefHat,
  ArrowRight,
  Star
} from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-slate-900 rounded-lg flex items-center justify-center">
                <Utensils className="w-5 h-5 text-amber-500" />
              </div>
              <span className="text-xl font-bold text-slate-900">PalateCode</span>
            </div>
            <nav className="hidden md:flex items-center gap-8">
              <Link href="#features" className="text-slate-600 hover:text-slate-900 transition-colors">Features</Link>
              <Link href="#pricing" className="text-slate-600 hover:text-slate-900 transition-colors">Pricing</Link>
              <Link href="/login" className="text-slate-600 hover:text-slate-900 transition-colors">Login</Link>
              <Link href="/register">
                <Button className="bg-amber-500 hover:bg-amber-600 text-slate-900">Get Started</Button>
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <section className="py-20 lg:py-32 bg-linear-to-b from-slate-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-amber-100 text-amber-700 px-4 py-2 rounded-full text-sm font-medium mb-6">
              <Star className="w-4 h-4" />
              Smart QR Dining Experience
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-slate-900 leading-tight mb-6">
              Transform Your Restaurant with
              <span className="text-amber-500"> Smart QR Menus</span>
            </h1>
            <p className="text-lg md:text-xl text-slate-600 mb-10 max-w-2xl mx-auto">
              Multi-tenant SaaS platform for QR Menu, Table Ordering, and Customer CRM. 
              Let customers scan, order, and pay — all from their phone.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/register">
                <Button size="lg" className="bg-slate-900 hover:bg-slate-800 text-white px-8 py-6 text-lg">
                  Start Free Trial
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <Link href="#features">
                <Button variant="outline" size="lg" className="px-8 py-6 text-lg">
                  See How It Works
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="py-20 lg:py-28 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
              Everything You Need to Run Your Restaurant
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              A complete solution for modern restaurants, cafes, and food businesses
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-14 h-14 bg-amber-100 rounded-xl flex items-center justify-center mb-6">
                <QrCode className="w-7 h-7 text-amber-600" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-3">Smart QR Codes</h3>
              <p className="text-slate-600">
                Generate unique QR codes for each table. Customers scan and instantly access your digital menu.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-14 h-14 bg-green-100 rounded-xl flex items-center justify-center mb-6">
                <Smartphone className="w-7 h-7 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-3">Mobile-First Ordering</h3>
              <p className="text-slate-600">
                Customers browse menu, add items to cart, and place orders directly from their smartphones.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center mb-6">
                <Utensils className="w-7 h-7 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-3">Real-Time Orders</h3>
              <p className="text-slate-600">
                Receive orders instantly in your dashboard. Update status from accepted to served in real-time.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-14 h-14 bg-purple-100 rounded-xl flex items-center justify-center mb-6">
                <Users className="w-7 h-7 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-3">Customer CRM</h3>
              <p className="text-slate-600">
                Track repeat customers, visit counts, and order history. Build lasting relationships.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-14 h-14 bg-red-100 rounded-xl flex items-center justify-center mb-6">
                <ChefHat className="w-7 h-7 text-red-600" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-3">Menu Management</h3>
              <p className="text-slate-600">
                Easily create categories, add items, set prices, toggle availability, and upload food images.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-14 h-14 bg-indigo-100 rounded-xl flex items-center justify-center mb-6">
                <BarChart3 className="w-7 h-7 text-indigo-600" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-3">Analytics Dashboard</h3>
              <p className="text-slate-600">
                View today's orders, revenue, active customers, and popular dishes at a glance.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="pricing" className="py-20 lg:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
              Simple, Transparent Pricing
            </h2>
            <p className="text-lg text-slate-600">
              Start free, upgrade when you're ready
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="border rounded-2xl p-8">
              <h3 className="text-xl font-semibold text-slate-900 mb-2">Starter</h3>
              <div className="text-4xl font-bold text-slate-900 mb-4">$0<span className="text-lg font-normal text-slate-500">/mo</span></div>
              <p className="text-slate-600 mb-6">Perfect for small cafes</p>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center gap-2 text-slate-600">
                  <span className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center text-green-600">✓</span>
                  Up to 10 tables
                </li>
                <li className="flex items-center gap-2 text-slate-600">
                  <span className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center text-green-600">✓</span>
                  Unlimited orders
                </li>
                <li className="flex items-center gap-2 text-slate-600">
                  <span className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center text-green-600">✓</span>
                  Basic menu management
                </li>
              </ul>
              <Link href="/register" className="block">
                <Button className="w-full" variant="outline">Get Started</Button>
              </Link>
            </div>

            <div className="border-2 border-amber-500 rounded-2xl p-8 relative">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-amber-500 text-white px-4 py-1 rounded-full text-sm font-medium">
                Most Popular
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-2">Professional</h3>
              <div className="text-4xl font-bold text-slate-900 mb-4">$49<span className="text-lg font-normal text-slate-500">/mo</span></div>
              <p className="text-slate-600 mb-6">For growing restaurants</p>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center gap-2 text-slate-600">
                  <span className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center text-green-600">✓</span>
                  Unlimited tables
                </li>
                <li className="flex items-center gap-2 text-slate-600">
                  <span className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center text-green-600">✓</span>
                  Customer CRM
                </li>
                <li className="flex items-center gap-2 text-slate-600">
                  <span className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center text-green-600">✓</span>
                  Analytics dashboard
                </li>
              </ul>
              <Link href="/register" className="block">
                <Button className="w-full bg-amber-500 hover:bg-amber-600 text-slate-900">Get Started</Button>
              </Link>
            </div>

            <div className="border rounded-2xl p-8">
              <h3 className="text-xl font-semibold text-slate-900 mb-2">Enterprise</h3>
              <div className="text-4xl font-bold text-slate-900 mb-4">$149<span className="text-lg font-normal text-slate-500">/mo</span></div>
              <p className="text-slate-600 mb-6">For restaurant chains</p>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center gap-2 text-slate-600">
                  <span className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center text-green-600">✓</span>
                  Multiple locations
                </li>
                <li className="flex items-center gap-2 text-slate-600">
                  <span className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center text-green-600">✓</span>
                  Priority support
                </li>
                <li className="flex items-center gap-2 text-slate-600">
                  <span className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center text-green-600">✓</span>
                  Custom branding
                </li>
              </ul>
              <Link href="/register" className="block">
                <Button className="w-full" variant="outline">Contact Us</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-slate-900 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Ready to Transform Your Restaurant?
          </h2>
          <p className="text-lg text-slate-300 mb-10">
            Join hundreds of restaurants already using PalateCode
          </p>
          <Link href="/register">
            <Button size="lg" className="bg-amber-500 hover:bg-amber-600 text-slate-900 px-8 py-6 text-lg">
              Start Your Free Trial
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </Link>
        </div>
      </section>

      <footer className="bg-slate-950 text-slate-400 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-slate-800 rounded-lg flex items-center justify-center">
                <Utensils className="w-4 h-4 text-amber-500" />
              </div>
              <span className="text-white font-semibold">PalateCode</span>
            </div>
            <p className="text-sm">© 2024 PalateCode. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}