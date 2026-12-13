# Estágio 1: Build da aplicação
FROM node:22-alpine AS dist

# Define o diretório de trabalho dentro do container
WORKDIR /app

# Copia os arquivos de dependência (package.json e package-lock.json)
COPY package*.json ./

# Instala as dependências 
RUN npm ci

# Copia o restante do código da aplicação
COPY . .

# Executa o build de produção
# (O comando npm run build cria o diretório 'dist')
RUN npm run build

# Estágio 2: Servidor Web de alta performance (Nginx)
FROM nginx:stable-alpine

# Remove a configuração padrão do Nginx
RUN rm /etc/nginx/conf.d/default.conf

# Copia a configuração customizada (suporte ao React Router / SPA fallback)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copia os arquivos estáticos gerados no estágio de build
COPY --from=dist /app/dist /usr/share/nginx/html

# Expõe a porta 80
EXPOSE 80

# Inicia o Nginx
CMD ["nginx", "-g", "daemon off;"]





# ###########################################################
# Deixei aqui comentado caso queira usar o Docker Antigo
#
# Apenas serve os arquivos já buildados localmente
# FROM nginx:stable-alpine

# Remover config padrão do nginx
#RUN rm /etc/nginx/conf.d/default.conf

# Copiar config customizada (suporte ao React Router)
#COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copiar o build gerado localmente
#COPY dist/ /usr/share/nginx/html

#EXPOSE 80

#CMD ["nginx", "-g", "daemon off;"]


#OCI - concexao com o oracle

#oci compute instance-console-connection create \
 # --instance-id "ocid1.instance.oc1.iad.anuwcljtgn66rwacgbsut4j5vuwpsc3fcwdpi4ae3yjs2svbgdg25mwdydba" \
  #--ssh-public-key-file ~/.ssh/minha-vm-sisco.pub \
  #--region us-ashburn-1

  #ssh -i ~/.ssh/minha-vm-sisco opc@IP_PUBLICO_DA_VM






#9:#spring.datasource.url=${SPRING_DB_URL_NEON} ok
#10:spring.datasource.url=${DB_URL}ok
#11:#spring.datasource.username=${SPRING_DB_USERNAME}ok
#12:spring.datasource.username=${SPRING_DB_USERNAME}ok
#13:#spring.datasource.password=${SPRING_DB_PASSWORD}ok
#14:spring.datasource.password=${SPRING_DB_PASSWORD}ok
#28:spring.app.jwtExpiration=${JWT_EXPIRATION}ok
#29:spring.app.jwtSecretKey=${JWT_ASSINATURA}ok
#31:spring.app.jwtRefreshExpiration=${JWT_REFRESH_EXPIRATION_MIN}ok
#32:spring.app.refreshRotatedGrace=${JWT_REFRESH_REFRESH_ROTATED_GRACE_MIN} A VER 
#39:spring.flyway.locations=${FLYWAY_LOCATIONS}OK
#40:spring.flyway.table=${FLYWAY_HISTORICO}OK
#41:#spring.flyway.schemas=${FLYWAY_SCHEMA}OK
#53:spring.data.redis.url=${REDIS_DATA_URL}nao usado prod
#54:#spring.data.redis.host=${REDIS_HOST}nao usado prod
#55:#spring.data.redis.port=${REDIS_PORT}nao usado prod
#56:#spring.data.redis.password=${REDIS_PASSWORD}nao usado prod
#63:app.cors.allowed-origins=${CORS_ALLOWED_ORIGINS}ok
#64:app.ratelimit.ip.max=${RATE_LIMIT_IP_MAX}ok
#65:app.ratelimit.ip.window.sec=${RATE_LIMIT_IP_WINDOW_SEC}ok
#66:app.ratelimit.ip.block.sec=${RATE_LIMIT_IP_BLOCK_SEC}ok
#67:app.ratelimit.login.fail.max=${RATE_LIMIT_MAX_FALHA_MAX} ok
#68:app.ratelimit.login.fail.window.sec=${RATE_LIMIT_JANELA_FALHAS_SEC}ok
#69:app.ratelimit.login.fail.block.sec=${RATE_LIMIT_BLOQUEIO_FALHAS_SEC}ok
#76:#application.security.jwt.secret-key=${JWT_SECRET}ok
#77:#application.security.jwt.expiration=${JWT_EXPIRATION}ok
#78:#application.security.jwt.refresh-expiration=${JWT_REFRESH_EXPIRATION} A VER TORCAR O NOME O TOKEN E OPACO##
