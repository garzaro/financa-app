const stats = [
  { number: "0+", label: "Usuários Ativos" },
  { number: "R$ 0+", label: "Patrimônio Gerenciado" },
  { number: "0.0%", label: "Uptime Garantido" },
  { number: "0/7", label: "Suporte Disponível" },
];

export default function About() {
  return (
    <section id="about" className="theme-transition py-20 md:py-32 bg-background text-foreground">
      <div className="container mx-auto px-4">
        {/* Main content */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center mb-20">
          {/* Left side - Text */}
          <div>
            <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">Sobre a Finança Pessoal</h2>
            <p className="text-lg text-muted-foreground mb-4 leading-relaxed">
              Plataforma de gestão financeira moderna, criada para simplificar a vida de pessoas que
              desejam tomar controle de suas finanças.
            </p>
            <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
              Com tecnologia de ponta, segurança bancária que ajudará você controlar suas finanças.
            </p>
            <div className="flex items-center gap-3">
              <div className="w-1 h-13 bg-blue-800 dark:bg-blue-900"></div>
              <p className="text-muted-foreground italic font-medium mt-3">
                Fundada em 2025, já transformamos a vida de uma ruma de gente.
              </p>
            </div>
          </div>

          {/* Right side - Decorative */}
          <div className="relative h-80 hidden md:block">
            <div className="absolute inset-0 bg-linear-to-br from-primary/10 to-secondary rounded-lg"></div>
            <div className="absolute top-8 right-8 w-24 h-24 bg-foreground/5 rounded-lg"></div>
            <div className="absolute bottom-8 left-8 w-32 h-32 bg-emerald-500/10 rounded-full"></div>
          </div>
        </div>

        {/* Statistics */}
        <div className="border-t border-border pt-16">
          <h3 className="text-2xl font-bold text-foreground mb-12">Números que Falam</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-4xl md:text-5xl font-bold text-blue-700 dark:text-blue-400 mb-2">{stat.number}</div>
                <p className="text-muted-foreground text-sm md:text-base">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
