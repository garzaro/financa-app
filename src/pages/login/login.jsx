import { useState } from "react";
import { useAuth } from "@/auth/useAuth.js";
import UsuarioService from "@/app/service/usuarioService.js";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button, Grid, Tooltip } from "@mui/material";
import Card from "@/components/template/card.jsx";
import FormGroup from "@/components/template/formGroup.jsx";
import SenhaVisibilityToggle from "@/components/utils/senhaVisibilityToggle.jsx";
import PanoDeFundo from "@/components/feedback/loader.jsx";
import { mensagemDeErro } from "@/components/utils/toastr.jsx";
import ThemeToggle from "@/components/ui/theme-toggle.jsx";

/**
 * TOD0-list
 * [] Apos login, atualizar a pagina volta pra tela de login
 * [] Apos logout o proximo formulario de login esta redirecionado para /
 * [] Configurar o proxy reverso na VM OCI
 *
 *
 * **/


function LoginForm() {
  const { login } = useAuth();
  const usuarioService = UsuarioService();
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [mostrarSenhaLogin, setMostrarSenhaLogin] = useState(false)
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  const destinationBack = location.state?.from?.pathname || '/home'; //home

  /**
   * logar
   * */
  const fazerLogin = (data) => {
    setLoading(true);

    usuarioService.autenticar({
      email: data.email,
      senha: data.senha,
    }).then((response) => {
      const tokenDto = response.data;
      login(tokenDto);

      setTimeout(() => navigate(destinationBack, { replace: true }), 700);
    }).catch((err) => {
      setLoading(false);
      mensagemDeErro(
        err.response?.data?.mensagem ||
        err.response?.data?.erros?.[0]?.mensagem ||
        "Erro ao autenticar"
      );
    });
  };

  function handleCancelarLogin() {
    navigate('/');
  }

  function toggleSenhaLogin() {
    setMostrarSenhaLogin(!mostrarSenhaLogin);
  }
  //const togglePassword = () => setShowPassword((prev) => !prev);

  return (
    <div className="container-fluid  justify-content-center align-items-center "
    > {/**min-vh-100**/}
      <div className="row justify-content-center ">
        {/* Header */}
        <header className="app-header py-4 px-6 flex justify-between items-center gap-4 flex-wrap"
        >
          <div className="flex items-center gap-2">
            <div className="bg-emerald-600 p-2 rounded-lg animate-pulse"></div>
            <span className="text-xl font-bold app-header__brand tracking-tight">
              <Link to="/" className="text-decoration-none">
                Finanças Pessoais
              </Link>
            </span>
          </div>

          <div className="flex items-center gap-4 flex-wrap">
            <ThemeToggle />
            <nav className="flex items-center gap-2">
              <span className="text-sm font-semibold text-emerald-600 hover:text-emerald-700 transition-all ">
                <Tooltip
                  title="Se ainda não possui acesso, clique no link,
                crie sua conta e obtenha acesso ao Financas Pessoais."
                  placement="right-end"
                >
                  <span >Ainda não tem conta?</span>
                </Tooltip>
              </span>
              <Link
                to="/join/sign-up"
                className="text-sm font-semibold hover:text-emerald-700 transition-all"
              >
                <span className="underline"> Cadastre-se </span>
              </Link>
            </nav>
          </div>
        </header>

        <div className="col-md-6 ">
          <div className="bs-docs-section">
            <Card title="Seja bem-vindo">
              <h6 className="text-center text-body-primary" style={{
                color: 'palegreen', fontFamily: 'inherit',
                fontSize: '12px', letterSpacing: '2px'
              }}
              >
                Faça login para acessar sua conta
              </h6>
              <div className="row ">
                <div className="col-lg-12  ">
                  <div className="bs-component  ">
                    <form onSubmit={handleSubmit(fazerLogin)} className="px-4">
                      <FormGroup label={
                        <span className="text-white">
                          Email:<span className="asterisco-vermelho">*</span>
                        </span>
                      }>
                        {/** Campo E-mail **/}
                        <input
                          type="email"
                          {...register("email", { required: "E-mail é obrigatório" })}
                          className="form-control form-control-lg text-white inputPlaceholder"
                          placeholder="Digite seu email"
                          id="email"
                        />
                        {errors.email &&
                          <span className="error" style={{ fontSize: '10px' }}>{errors.email.message}</span>}
                      </FormGroup>

                      <FormGroup label={
                        <span className="text-white">
                          Senha:<span className="asterisco-vermelho">*</span>
                        </span>
                      }>
                        <div className="position-relative">
                          {/** Campo Senha **/}
                          <input
                            type={mostrarSenhaLogin ? "text" : "password"}
                            {...register("senha", { required: "Senha é obrigatória" })}
                            className="form-control form-control-lg text-white inputPlaceholder"
                            placeholder="Digite sua senha"
                          />
                          <SenhaVisibilityToggle
                            mostrarSenha={mostrarSenhaLogin}
                            onClick={toggleSenhaLogin}
                          />
                        </div>
                        {errors.senha &&
                          <span className="error-backend" style={{ fontSize: '10px' }}>{errors.senha.message}</span>}
                      </FormGroup>
                      {/**
                     esqueceu a senha
                     **/
                      }
                      <div className="nav-signin-tooltip-footer">Esqueceu a senha?
                        <Link
                          to="/redefinir-senha"
                          className="nav-a text-decoration-none"
                          aria-label="Esqueceu a senha? Clique aqui para criar uma nova."
                        >&nbsp;
                          Clique aqui.
                        </Link>
                      </div>
                      {/**
                     Botão de Login
                     **/
                      }
                      <div className="d-flex align-items-center gap-2">
                        <div>
                          <button
                            type="submit"
                            className="btn btn-success btn-sm mt-3"
                          >
                            <i className="pi pi-sign-in"></i> <span>ENTRAR</span>
                          </button>
                        </div>
                        <div>
                          <button
                            type="button" className="btn btn-danger btn-sm mt-3"
                            onClick={handleCancelarLogin}
                          >
                            <i className="pi pi-times"></i> <span>CANCELAR</span>
                          </button>
                        </div>
                      </div>
                      {/**
                     cadastre-se
                     **/
                      }
                      <div className="d-flex mb-0 mt-1 align-items-center my-3">
                        <div className="grow border-top border-secondary"></div>
                        <span className="px-2 text-secondary text-nowrap">
                          Ou Cadastre-se
                        </span>
                        <div className="grow border-top border-secondary"></div>
                      </div>

                      <div className="p-0">
                        <h4 className="text-center mt-0 mb-1">
                          Continue acessando.
                        </h4>
                        <p className="text-center mb-0"
                          style={{ fontSize: '10px', letterSpacing: '2px' }}
                        >
                          AQUI VAI SER IMPLEMENTADO LOGIN SOCIAL
                        </p>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
      {/**
     Backdrop MUI
     indicador de carregamento durante o processo de autenticação.
     **/
      }
      <PanoDeFundo
        open={loading}
        color="inherit"
        titulo="Autenticando"
        mensagem="Estamos verificando suas credenciais, por favor aguarde..."
      />
    </div>
  );
};
export default LoginForm;

/**
 * optional chaining ?
 * **/