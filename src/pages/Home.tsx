import { Link } from "react-router-dom";
import { adventures } from "../data/adventures";
import { Button } from "../components/ui/button";
import { ArrowRight, MapPin, Calendar, Users } from "lucide-react";

export default function Home() {
  const latest = adventures[0];
  
  return (
    <div className="min-h-screen">
      {/* Hero Section with Background Image */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-br from-primary-900/95 via-primary-800/90 to-gray-900/95 dark:from-gray-900/95 dark:via-primary-900/90 dark:to-gray-950/95 z-10"></div>
          <img
            src="https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1920&q=80"
            alt="Family Adventure Background"
            className="w-full h-full object-cover"
          />
        </div>

        {/* Hero Content */}
        <div className="relative z-20 container mx-auto px-4 py-20">
          <div className="max-w-4xl mx-auto text-center">
            {/* Subtitle Badge */}
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-6 py-2 mb-8">
              <MapPin className="w-4 h-4 text-primary-300" />
              <span className="text-white/90 text-sm font-medium">Explore the World Together</span>
            </div>

            {/* Main Heading */}
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold mb-6 text-white leading-tight">
              Welcome to Our
              <span className="block mt-2 bg-gradient-to-r from-primary-300 via-primary-200 to-white bg-clip-text text-transparent">
                Family Adventures
              </span>
            </h1>

            {/* Description */}
            <p className="text-xl md:text-2xl text-white/80 mb-12 max-w-2xl mx-auto leading-relaxed">
              Creating unforgettable memories, exploring breathtaking destinations, and sharing incredible experiences together.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link to="/adventures">
                <Button 
                  size="lg" 
                  className="group bg-white text-primary-900 hover:bg-white/90 text-lg px-8 py-6 rounded-full shadow-2xl hover:shadow-primary-500/50 transition-all duration-300"
                >
                  Explore Adventures
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link to="/about">
                <Button 
                  size="lg" 
                  variant="outline"
                  className="border-2 border-white/30 text-white hover:bg-white/10 hover:border-white/50 text-lg px-8 py-6 rounded-full backdrop-blur-sm transition-all duration-300"
                >
                  About Our Family
                </Button>
              </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-8 mt-20 max-w-2xl mx-auto">
              <div className="text-center">
                <div className="text-4xl font-bold text-white mb-2">{adventures.length}+</div>
                <div className="text-white/70 text-sm uppercase tracking-wide">Adventures</div>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-white mb-2">10+</div>
                <div className="text-white/70 text-sm uppercase tracking-wide">Countries</div>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-white mb-2">50+</div>
                <div className="text-white/70 text-sm uppercase tracking-wide">Memories</div>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-20 animate-bounce">
          <div className="w-6 h-10 border-2 border-white/30 rounded-full flex justify-center pt-2">
            <div className="w-1.5 h-3 bg-white/50 rounded-full"></div>
          </div>
        </div>
      </section>

      {/* Latest Adventure Section */}
      <section className="py-24 bg-gradient-to-b from-white to-gray-50 dark:from-gray-900 dark:to-gray-800">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            {/* Section Header */}
            <div className="text-center mb-16">
              <span className="inline-block text-primary-600 dark:text-primary-400 font-semibold text-sm uppercase tracking-wider mb-4">
                Featured Story
              </span>
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
                Latest Adventure
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
                Discover our most recent journey and the amazing experiences we had
              </p>
            </div>

            {/* Adventure Card */}
            <Link to={`/adventures/${latest.slug}`} className="group block">
              <div className="relative overflow-hidden rounded-3xl shadow-2xl transition-all duration-500 hover:shadow-primary-500/20 hover:-translate-y-2">
                {/* Image */}
                <div className="relative h-[500px] overflow-hidden">
                  <img
                    src={latest.image}
                    alt={latest.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
                  
                  {/* Content Overlay */}
                  <div className="absolute bottom-0 left-0 right-0 p-8 md:p-12">
                    <div className="flex flex-wrap gap-3 mb-4">
                      {latest.tags?.slice(0, 3).map((tag: string, index: number) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-4 py-1.5 bg-white/20 backdrop-blur-sm border border-white/30 rounded-full text-xs font-medium text-white"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    
                    <h3 className="text-3xl md:text-4xl font-bold text-white mb-4">
                      {latest.title}
                    </h3>
                    
                    <p className="text-lg text-white/90 mb-6 max-w-2xl">
                      {latest.excerpt}
                    </p>
                    
                    <div className="flex flex-wrap items-center gap-6 text-white/80">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-5 h-5" />
                        <span className="text-sm">{latest.date}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-5 h-5" />
                        <span className="text-sm">{latest.location}</span>
                      </div>
                    </div>
                    
                    <div className="mt-6">
                      <span className="inline-flex items-center gap-2 text-white font-semibold group-hover:gap-4 transition-all">
                        Read Full Story
                        <ArrowRight className="w-5 h-5" />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Call to Action Section */}
      <section className="py-24 bg-gradient-to-r from-primary-600 to-primary-500 dark:from-primary-900 dark:to-primary-800">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <Users className="w-16 h-16 text-white/90 mx-auto mb-6" />
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Join Us on Our Journey
            </h2>
            <p className="text-xl text-white/90 mb-10 max-w-2xl mx-auto">
              Follow along as we explore new destinations, create lasting memories, and share our family adventures with the world.
            </p>
            <Link to="/adventures">
              <Button 
                size="lg" 
                className="bg-white text-primary-600 hover:bg-white/90 text-lg px-10 py-6 rounded-full shadow-xl hover:shadow-2xl transition-all duration-300"
              >
                View All Adventures
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
