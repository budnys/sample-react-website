import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";

export default function About() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-16">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            About Our Family
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300">
            We are a family who loves to travel, explore, and make memories together.
          </p>
        </div>

        {/* Family Members */}
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <Card className="hover:shadow-xl transition-shadow duration-300">
            <CardHeader>
              <div className="w-full h-64 bg-gradient-to-br from-primary-400 to-primary-600 rounded-lg mb-4 flex items-center justify-center">
                <span className="text-6xl text-white">👩</span>
              </div>
              <CardTitle>Alice</CardTitle>
              <CardDescription>Planner & Photographer</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 dark:text-gray-400">
                The mastermind behind our adventures, capturing every precious moment.
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-xl transition-shadow duration-300">
            <CardHeader>
              <div className="w-full h-64 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg mb-4 flex items-center justify-center">
                <span className="text-6xl text-white">👨</span>
              </div>
              <CardTitle>Bob</CardTitle>
              <CardDescription>Driver & Cook</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 dark:text-gray-400">
                Keeps us moving and well-fed throughout our journeys.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
