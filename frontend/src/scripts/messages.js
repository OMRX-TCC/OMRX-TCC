export const HTTP_ERROR_MESSAGES = {
  network: "Não foi possível conectar ao servidor. Tente novamente.",
  unknown: "Algo deu errado. Tente novamente.",
};

export const REGISTER_MESSAGES = {
  submitting: "Criando conta...",
  unexpectedError: "Não foi possível criar sua conta. Tente novamente.",
};

export const LOGIN_MESSAGES = {
  submitting: "Entrando...",
  unexpectedError: "Não foi possível entrar. Tente novamente.",
};

export const LINK_CHECK_MESSAGES = {
  emptyLink: "Cole um link para verificar.",
  invalidLink: "Informe um link válido, como https://exemplo.com.",
  submitting: "Verificando...",
  unexpectedError: "Não foi possível verificar o link. Tente novamente.",
};

export const VERIFY_RESULT_MESSAGES = {
  safe: {
    headline: "Este link é seguro",
    description:
      "Não encontramos nada de perigoso neste site. Mesmo assim, tome cuidado antes de informar senhas, dados do cartão ou documentos pessoais.",
  },
  unsafe: {
    headline: "Este link apresenta sinais de risco",
    description:
      "Encontramos sinais de que este site pode ser um golpe. Não abra o link e não informe senhas, dados do cartão ou documentos pessoais.",
  },
};

export const CERTIFICATE_STATUS_MESSAGES = {
  valid: "Válido",
  invalid: "Inválido",
  notFound: "Não encontrado",
};

export const RESEND_EMAIL_MESSAGES = {
  resending: "Reenviando...",
  resent: "Enviamos um novo link para o seu e-mail.",
  unexpectedError: "Não foi possível reenviar o e-mail. Tente novamente.",
};

export const ACCOUNT_MESSAGES = {
  unexpectedError: "Não foi possível carregar os dados da sua conta. Tente novamente.",
};

export const EDIT_ACCOUNT_MESSAGES = {
  submitting: "Salvando...",
  noChanges: "Nenhuma alteração para salvar.",
  saved: "Dados atualizados com sucesso.",
  unexpectedError: "Não foi possível salvar as alterações. Tente novamente.",
};

export const DELETE_ACCOUNT_MESSAGES = {
  submitting: "Excluindo...",
  unexpectedError: "Não foi possível excluir sua conta. Tente novamente.",
};

export const FORGOT_PASSWORD_MESSAGES = {
  submitting: "Enviando...",
  unexpectedError: "Não foi possível enviar o link de recuperação. Tente novamente.",
};

export const RESET_PASSWORD_MESSAGES = {
  submitting: "Salvando...",
  invalidLink: "Link de redefinição de senha inválido ou já utilizado.",
  unexpectedError: "Não foi possível redefinir sua senha. Tente novamente.",
};

export const VERIFY_EMAIL_MESSAGES = {
  invalidLink: "Link de verificação inválido ou já utilizado.",
  unexpectedError: "Não foi possível confirmar seu e-mail. Tente novamente.",
};
