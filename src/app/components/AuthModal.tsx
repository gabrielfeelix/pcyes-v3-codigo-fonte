import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useFocusTrap } from "../lib/useFocusTrap";
import { motion, AnimatePresence } from "motion/react";
import { useTheme } from "./ThemeProvider";
import { X, Mail, Lock, User, IdCard, Cake, Phone, Eye, EyeOff, Loader2, ArrowRight, AlertCircle, Check } from "lucide-react";
import { useAuth, type AccountType, type CompanyRegistration, type PersonRegistration } from "./AuthContext";
import { toTitleCase } from "../lib/cnpj";
import { UNDERAGE_MSG, birthdateIssue, birthdateToIso, formatBirthdate } from "../lib/birthdate";
import { formatCpf, isValidCpf } from "../lib/cpf";
import { PASSWORD_HINT, passwordIssue } from "../lib/password";
import { formatPhone, isValidPhone } from "../lib/phone";
import { SocialButtons } from "./auth/SocialButtons";
import { RegisterCompanyForm } from "./auth/RegisterCompanyForm";
import { ForgotPasswordForm } from "./auth/ForgotPasswordForm";

const ACCOUNT_TABS: { kind: AccountType; label: string }[] = [
  { kind: "pf", label: "Pessoa Física" },
  { kind: "pj", label: "Pessoa Jurídica" },
];

export function AuthModal() {
  const {
    authModalOpen, setAuthModalOpen, authModalTab, setAuthModalTab,
    authModalKind, setAuthModalKind,
    login, socialLogin, register, registerCompany, authRedirect, setAuthRedirect,
  } = useAuth();
  const navigate = useNavigate();
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark" || resolvedTheme === undefined;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [cpf, setCpf] = useState("");
  const [phone, setPhone] = useState("");
  const [birthday, setBirthday] = useState("");
  const [whatsappOptIn, setWhatsappOptIn] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<{ kind: AccountType; name: string } | null>(null);
  const [forgotPassword, setForgotPassword] = useState(false);
  const [socialLoading, setSocialLoading] = useState<string | null>(null);

  /* O tipo de conta só existe no cadastro. Login é por e-mail e senha — a conta
     já sabe se é PF ou PJ, e perguntar aqui só faria o usuário errar. */
  const isCompanyRegister = authModalTab === "register" && authModalKind === "pj";

  const afterAuth = useCallback(() => {
    if (authRedirect) { const dest = authRedirect; setAuthRedirect(null); navigate(dest); }
  }, [authRedirect, setAuthRedirect, navigate]);

  /* Fecha o modal e leva pro destino que interrompeu o cadastro. Sai daqui e
     não do AuthContext porque a tela de sucesso precisa ficar no ar antes. */
  const finishRegister = useCallback(() => {
    setSuccess(null);
    setAuthModalOpen(false);
    afterAuth();
  }, [setAuthModalOpen, afterAuth]);

  /* Sair da tela de sucesso nunca é desistir: a conta já existe e o destino
     ainda vale, então ✕, Esc e clique no overlay levam pro mesmo lugar que a
     espera levaria. */
  const closeModal = useCallback(() => {
    if (success) { finishRegister(); return; }
    setAuthModalOpen(false);
    setAuthRedirect(null);
  }, [success, finishRegister, setAuthModalOpen, setAuthRedirect]);
  const dialogRef = useFocusTrap<HTMLDivElement>(authModalOpen, closeModal);

  useEffect(() => {
    if (!authModalOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [authModalOpen]);

  /* Uma batida de 1,9s: dá pra ler duas linhas curtas e não vira pedágio. */
  useEffect(() => {
    if (!success) return;
    const t = setTimeout(finishRegister, 1900);
    return () => clearTimeout(t);
  }, [success, finishRegister]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (authModalTab === "register") {
      if (!isValidCpf(cpf)) { setError("CPF inválido. Confira os números."); return; }
      /* Termo de Uso: conta e compra só a partir de 18 anos. */
      const bday = birthdateIssue(birthday);
      if (bday === "underage") { setError(UNDERAGE_MSG); return; }
      if (bday) { setError(bday === "empty" ? "Informe a data de nascimento." : "Data de nascimento inválida. Confira dia, mês e ano."); return; }
      /* Celular é opcional, mas meio celular não é: só cobra quem começou. */
      if (phone && !isValidPhone(phone)) { setError("Celular incompleto. Use DDD e 9 dígitos."); return; }
      if (whatsappOptIn && !phone) { setError("Informe o celular para receber pelo WhatsApp."); return; }
      const weak = passwordIssue(password);
      if (weak) { setError(weak); return; }
    }

    setLoading(true);
    try {
      if (authModalTab === "login") {
        await login(email, password);
        afterAuth();
      } else {
        await register({ firstName, lastName, cpf: formatCpf(cpf), birthday: birthdateToIso(birthday) ?? "", email, phone, password, whatsappOptIn } satisfies PersonRegistration);
        setSuccess({ kind: "pf", name: firstName.trim() });
      }
    } finally { setLoading(false); }
  };

  const handleCompanySubmit = async (data: CompanyRegistration) => {
    setLoading(true);
    try {
      await registerCompany(data);
      setSuccess({ kind: "pj", name: toTitleCase(data.company.razaoSocial) });
    } finally { setLoading(false); }
  };

  const handleSocial = async (provider: string) => {
    setSocialLoading(provider);
    try {
      await socialLogin(provider);
      afterAuth();
    }
    finally { setSocialLoading(null); }
  };

  const reset = () => { setEmail(""); setPassword(""); setFirstName(""); setLastName(""); setCpf(""); setPhone(""); setWhatsappOptIn(false); setError(null); setSuccess(null); setShowPassword(false); setForgotPassword(false); };
  const dismiss = () => { if (success) { finishRegister(); return; } setAuthModalOpen(false); setAuthRedirect(null); reset(); };

  /* Genérico nas duas abas do cadastro: a tab ativa já diz qual é, e trocar o
     subtítulo junto fazia o header pular a cada clique. */
  const subtitle = success ? null : forgotPassword ? "Recuperar senha" : authModalTab === "login" ? "Bem-vindo de volta" : "Crie sua conta";

  return (
    <AnimatePresence>
      {authModalOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] bg-black/70 backdrop-blur-md" onClick={dismiss} />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-[71] flex items-center justify-center p-4"
          >
            <div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-label="Entrar ou criar conta"
              className="w-full max-w-[420px] max-h-[92vh] overflow-y-auto"
              style={{ borderRadius: "var(--radius-card-md)", background: isDark ? "#161617" : "white", border: isDark ? "1px solid rgba(var(--foreground-rgb), 0.06)" : "1px solid rgba(0,0,0,0.08)" }}
            >
              {/* Header */}
              <div className="relative px-8 pt-8 pb-6 text-center">
                <button onClick={dismiss}
                  aria-label="Fechar"
                  className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-foreground/30 hover:text-foreground hover:bg-foreground/5 transition-all cursor-pointer"
                ><X size={16} aria-hidden="true" /></button>

                <div className="mb-5">
                  <img src="https://pcyes-cdn.oderco.com.br/Logotipos/PCYES/Simbolo-Logo-Horiz-Vermelho.png" alt="PCYES" className="h-[28px] w-auto mx-auto object-contain" />
                </div>
                {subtitle && (
                  <p className="text-foreground/40" style={{ fontFamily: "var(--font-family-inter)", fontSize: "var(--text-sm)" }}>
                    {subtitle}
                  </p>
                )}
              </div>

              {/* Tipo de conta — só no cadastro. Fica visível em vez de escondido
                  atrás de um link porque a escolha muda o preço da loja inteira.
                  Sublinhado em vez de pílula preenchida: com fill e canto
                  arredondado ele virava sósia do par Apple|Discord logo abaixo,
                  e um é modo, o outro é ação. Tab sublinhada lê como navegação. */}
              {authModalTab === "register" && !forgotPassword && !success && (
                <div className="border-b border-foreground/8">
                  <div role="tablist" aria-label="Tipo de conta" className="flex items-center justify-center gap-8">
                    {ACCOUNT_TABS.map(({ kind, label }) => {
                      const active = authModalKind === kind;
                      return (
                        <button key={kind} type="button" role="tab" aria-selected={active}
                          onClick={() => { setAuthModalKind(kind); reset(); }}
                          className={`relative pb-3 transition-colors duration-200 cursor-pointer ${active ? "text-foreground" : "text-foreground/35 hover:text-foreground/70"}`}
                          style={{ fontFamily: "var(--font-family-inter)", fontSize: "var(--text-sm)", fontWeight: "var(--font-weight-medium)" }}
                        >
                          {label}
                          {active && (
                            <motion.span layoutId="account-kind-underline"
                              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                              className="absolute -bottom-px left-0 right-0 h-[2px] bg-primary" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}


              {/* No login o header já dá o respiro; no cadastro quem separa é a
                  régua das tabs, então o corpo precisa do próprio topo. */}
              <div className={authModalTab === "register" && !success ? "pt-6" : ""}>
              {success ? (
                /* A conta já existe e a pessoa já está logada — isto é aviso,
                   não etapa. Sem botão: qualquer coisa clicável aqui vira
                   pedágio no fim de um formulário que a pessoa acabou de
                   preencher. */
                <div role="status" className="px-8 pb-8 pt-2 text-center">
                  <motion.span
                    initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500"
                  ><Check size={22} aria-hidden="true" /></motion.span>
                  {/* Mesmo título nos dois. "Revenda" seria palavra que a
                      pessoa nunca viu no fluxo, e "pessoa jurídica" só repete a
                      aba que ela acabou de clicar — a razão social logo abaixo
                      já diz que a conta é da empresa. */}
                  <p className="text-foreground" style={{ fontFamily: "var(--font-family-inter)", fontSize: "var(--text-sm)", fontWeight: "var(--font-weight-medium)" }}>
                    Conta criada
                  </p>
                  {/* No PF a segunda linha cumprimenta; no PJ ela confirma qual
                      empresa entrou, que é o dado que a pessoa quer conferir. */}
                  <p className="pt-1 text-foreground/40" style={{ fontFamily: "var(--font-family-inter)", fontSize: "var(--text-caption)" }}>
                    {success.kind === "pj" ? success.name : `Boas-vindas, ${success.name}.`}
                  </p>
                  {/* Só quando houve desvio: sem isso o salto pro checkout
                      parece o modal fazendo algo por conta própria. */}
                  {authRedirect && (
                    <p className="pt-3 text-foreground/30" style={{ fontFamily: "var(--font-family-inter)", fontSize: "var(--text-caption)" }}>
                      Levando você de volta…
                    </p>
                  )}
                </div>
              ) : forgotPassword ? (
                <ForgotPasswordForm onBackToLogin={() => setForgotPassword(false)} />
              ) : isCompanyRegister ? (
                <RegisterCompanyForm submitting={loading} onSubmit={handleCompanySubmit} onGoToLogin={() => { setAuthModalTab("login"); reset(); }} />
              ) : (
                <>
                  <SocialButtons isDark={isDark} loadingProvider={socialLoading} onSelect={handleSocial} />

                  {/* Divider */}
                  <div className="px-8 py-5 flex items-center gap-4">
                    <div className="flex-1 h-px bg-foreground/5" />
                    <span className="text-foreground/20" style={{ fontFamily: "var(--font-family-inter)", fontSize: "var(--text-caption)" }}>ou</span>
                    <div className="flex-1 h-px bg-foreground/5" />
                  </div>

                  {/* Form */}
                  <form onSubmit={handleSubmit} className="px-8 pb-8 space-y-3">
                    {authModalTab === "register" && (
                      <>
                        {/* Nome e sobrenome separados porque é assim que a nota
                            fiscal e o cadastro do Magento pedem — dividir uma
                            string depois erra em nome composto. */}
                        <div className="grid grid-cols-2 gap-2.5">
                          <div className="relative">
                            <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/20" aria-hidden="true" />
                            <input type="text" placeholder="Nome" value={firstName} onChange={(e) => setFirstName(e.target.value)} required
                              className="w-full pl-10 pr-4 py-3 bg-foreground/[0.03] border border-foreground/8 text-foreground placeholder:text-foreground/20 focus:border-foreground/20 focus:outline-none transition-colors"
                              style={{ borderRadius: "var(--radius-button)", fontFamily: "var(--font-family-inter)", fontSize: "var(--text-sm)" }} />
                          </div>
                          <input type="text" placeholder="Sobrenome" value={lastName} onChange={(e) => setLastName(e.target.value)} required
                            className="w-full px-4 py-3 bg-foreground/[0.03] border border-foreground/8 text-foreground placeholder:text-foreground/20 focus:border-foreground/20 focus:outline-none transition-colors"
                            style={{ borderRadius: "var(--radius-button)", fontFamily: "var(--font-family-inter)", fontSize: "var(--text-sm)" }} />
                        </div>
                        {/* CPF e data de nascimento lado a lado: os dois curtos e numéricos.
                            Tabular-nums porque são conferidos dígito a dígito. */}
                        <div>
                          <div className="grid grid-cols-2 gap-2.5">
                            <div className="relative">
                              <IdCard size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/20" aria-hidden="true" />
                              <input type="text" inputMode="numeric" placeholder="CPF" value={cpf} required
                                aria-label="CPF" aria-invalid={cpf.length === 14 && !isValidCpf(cpf)}
                                onChange={(e) => { setCpf(formatCpf(e.target.value)); setError(null); }}
                                className="w-full pl-10 pr-4 py-3 bg-foreground/[0.03] border border-foreground/8 text-foreground placeholder:text-foreground/20 focus:border-foreground/20 focus:outline-none transition-colors"
                                style={{ borderRadius: "var(--radius-button)", fontFamily: "var(--font-family-inter)", fontSize: "var(--text-sm)", fontVariantNumeric: "tabular-nums" }} />
                            </div>
                            <div className="relative">
                              <Cake size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/20" aria-hidden="true" />
                              <input type="text" inputMode="numeric" autoComplete="bday" placeholder="Nascimento" value={birthday} required
                                aria-label="Data de nascimento (dd/mm/aaaa)"
                                aria-invalid={birthdateIssue(birthday) === "underage" || birthdateIssue(birthday) === "invalid"}
                                onChange={(e) => { setBirthday(formatBirthdate(e.target.value)); setError(null); }}
                                className="w-full pl-10 pr-4 py-3 bg-foreground/[0.03] border border-foreground/8 text-foreground placeholder:text-foreground/20 focus:border-foreground/20 focus:outline-none transition-colors"
                                style={{ borderRadius: "var(--radius-button)", fontFamily: "var(--font-family-inter)", fontSize: "var(--text-sm)", fontVariantNumeric: "tabular-nums" }} />
                            </div>
                          </div>
                        </div>
                      </>
                    )}
                    <div className="relative">
                      <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/20" />
                      <input type="email" placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} required
                        className="w-full pl-10 pr-4 py-3 bg-foreground/[0.03] border border-foreground/8 text-foreground placeholder:text-foreground/20 focus:border-foreground/20 focus:outline-none transition-colors"
                        style={{ borderRadius: "var(--radius-button)", fontFamily: "var(--font-family-inter)", fontSize: "var(--text-sm)" }} />
                    </div>
                    {/* Opcional de verdade: serve pra aviso de entrega, não pra
                        autenticar. Quem não quiser dar o número passa direto. */}
                    {authModalTab === "register" && (
                      <div className="relative">
                        <Phone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/20" aria-hidden="true" />
                        <input type="tel" inputMode="numeric" placeholder="Celular (opcional)" value={phone}
                          aria-label="Celular (opcional)"
                          onChange={(e) => { setPhone(formatPhone(e.target.value)); setError(null); }}
                          className="w-full pl-10 pr-4 py-3 bg-foreground/[0.03] border border-foreground/8 text-foreground placeholder:text-foreground/20 focus:border-foreground/20 focus:outline-none transition-colors"
                          style={{ borderRadius: "var(--radius-button)", fontFamily: "var(--font-family-inter)", fontSize: "var(--text-sm)", fontVariantNumeric: "tabular-nums" }} />
                      </div>
                    )}
                    {/* Aceite da Meta e da LGPD: nasce desmarcado, senão não vale
                        como consentimento. Fica colado no celular porque é sobre ele. */}
                    {authModalTab === "register" && (
                      <label className="flex items-start gap-2.5 cursor-pointer select-none px-0.5">
                        <input type="checkbox" checked={whatsappOptIn}
                          onChange={(e) => { setWhatsappOptIn(e.target.checked); setError(null); }}
                          className="accent-primary mt-0.5 shrink-0 cursor-pointer" style={{ width: 16, height: 16 }} />
                        <span className="text-foreground/55" style={{ fontFamily: "var(--font-family-inter)", fontSize: "var(--text-caption)", lineHeight: 1.5 }}>
                          Aceito receber atualizações dos pedidos por WhatsApp e e-mail, além de pesquisas e ofertas.
                        </span>
                      </label>
                    )}
                    <div className="relative">
                      <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/20" />
                      <input type={showPassword ? "text" : "password"} placeholder="Senha" value={password} onChange={(e) => { setPassword(e.target.value); setError(null); }} required
                        className="w-full pl-10 pr-10 py-3 bg-foreground/[0.03] border border-foreground/8 text-foreground placeholder:text-foreground/20 focus:border-foreground/20 focus:outline-none transition-colors"
                        style={{ borderRadius: "var(--radius-button)", fontFamily: "var(--font-family-inter)", fontSize: "var(--text-sm)" }} />
                      <button type="button" onClick={() => setShowPassword(!showPassword)}
                        aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                        className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center text-foreground/20 hover:text-foreground/50 transition-colors cursor-pointer"
                      >{showPassword ? <EyeOff size={15} /> : <Eye size={15} />}</button>
                    </div>

                    {/* Some quando o erro aparece: a regra e a mensagem são a
                        mesma frase, e cinza logo acima do vermelho lê como bug. */}
                    {authModalTab === "register" && !error && (
                      <p className="text-foreground/40" style={{ fontFamily: "var(--font-family-inter)", fontSize: "var(--text-caption)" }}>
                        {PASSWORD_HINT}
                      </p>
                    )}

                    {error && (
                      <p role="alert" className="flex items-start gap-2 text-primary" style={{ fontFamily: "var(--font-family-inter)", fontSize: "var(--text-caption)" }}>
                        <AlertCircle size={14} className="mt-px shrink-0" aria-hidden="true" />{error}
                      </p>
                    )}

                    {authModalTab === "login" && (
                      <div className="text-right">
                        <button type="button" onClick={() => setForgotPassword(true)}
                          className="text-foreground/30 hover:text-primary transition-colors cursor-pointer"
                          style={{ fontFamily: "var(--font-family-inter)", fontSize: "var(--text-caption)" }}
                        >Esqueceu a senha?</button>
                      </div>
                    )}

                    <button type="submit" disabled={loading}
                      className="w-full py-3.5 bg-primary text-primary-foreground hover:brightness-110 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                      style={{ borderRadius: "var(--radius-button)", fontFamily: "var(--font-family-inter)", fontSize: "var(--text-sm)", fontWeight: "var(--font-weight-medium)" }}
                    >
                      {loading ? <Loader2 size={16} className="animate-spin" /> : (
                        <>{authModalTab === "login" ? "Entrar" : "Criar conta"}<ArrowRight size={15} /></>
                      )}
                    </button>

                    {authModalTab === "register" && (
                      <p className="pt-1 text-center text-foreground/25" style={{ fontFamily: "var(--font-family-inter)", fontSize: "var(--text-caption)" }}>
                        Ao criar a conta você aceita os{" "}
                        <a href="/termos-de-uso" target="_blank" className="underline hover:text-foreground/50 transition-colors">Termos de Uso</a>{" "}
                        e a{" "}
                        <a href="/politica-de-privacidade" target="_blank" className="underline hover:text-foreground/50 transition-colors">Política de Privacidade</a>.
                      </p>
                    )}
                  </form>
                </>
              )}
              </div>

              {!forgotPassword && !success && (
              <p className="px-8 pb-8 text-center text-foreground/30" style={{ fontFamily: "var(--font-family-inter)", fontSize: "var(--text-sm)" }}>
                {authModalTab === "login" ? "Não tem conta? " : "Já tem conta? "}
                <button type="button" onClick={() => { setAuthModalTab(authModalTab === "login" ? "register" : "login"); reset(); }}
                  className="text-primary hover:underline cursor-pointer"
                >{authModalTab === "login" ? "Cadastre-se" : "Faça login"}</button>
              </p>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
