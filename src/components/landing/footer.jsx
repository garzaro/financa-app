import { Link } from "react-router-dom";

export default function Footer (){

  const anoAtual = new Date().getFullYear();

  return (
    <footer className="theme-transition bg-card text-card-foreground border-t border-border">
      <div className="container mx-auto px-4 py-16">
        {/** conteudo principal do rodapé **/}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          {/** brand **/}
          <div>
            <div className="flex items-center gap-4 mb-4">
              <div className="w-10 h-10 bg-linear-to-br from-pink-900 to-pink-600 rounded-lg flex items-center
               justify-center"
              >
                <span className="text-white font-bold"> FP </span>
              </div>
              <span className="text-card-foreground text-sm font-bold"> Fincanças Pessoais </span>
            </div>
            <p className="text-muted-foreground text-sm"> Sua liberdade fincanceira </p>
          </div>

          {/** Produto **/}
          <div>
            <h4 className="font-bold text-card-foreground mb-4"> Produto </h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="">
                <a href="#services" className="text-muted-foreground hover:text-foreground transition-colors">
                  Serviços
                </a>
              </li>
              <li className="">
                <a href="#about" className="text-muted-foreground hover:text-foreground transition-colors">
                  Sobre
                </a>
              </li>
              <li className="">
                <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                  Blog
                </a>
              </li>
            </ul>
          </div>

          {/** Empresa **/}
          <div>
            <h4 className="font-bold text-card-foreground mb-4"> Empresa </h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                    Sobre nós
                  </a>
                </li>
                <li>
                  <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                    Contato
                  </a>
                </li>
              </ul>
            </div>

          {/** Legal **/}
          <div>
            <h4 className="font-bold text-card-foreground mb-4"> Legal </h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                  Privacidade
                </a>
              </li>
              <li>
                <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                  Termos de Serviço
                </a>
              </li>
              <li>
                <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                  Segurança
                </a>
              </li>
              <li>
                <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                  Cookies
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/** Divider **/}
        <div className="border-t border-border pt-8">
          {/** bottom section **/}
          <div className="flex flex-col md:flex-row justify-between items-center text-sm text-muted-foreground ">
            <p>
              &copy; { anoAtual } Finanças Pessoais. Todos os direitos tortos.
              Desenvolvido por
              <code className="text-muted-foreground">
                <i className="capitalize"> cleber garzaro </i>
                <Link
                  to="https://github.com/garzaro"
                  className="text-muted-foreground hover:text-foreground transition-colors text-decoration-none"
                  target="_blank"
                >
                  Github
                </Link>
              </code>
            </p>

            <div className="flex gap-6 mt-4 md:mt-0">
              <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                Facebook
              </a>

              <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                Instagram
              </a>

              <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                Linkedin
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
