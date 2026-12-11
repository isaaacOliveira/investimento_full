FROM node:22-alpine AS frontend

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build


FROM php:8.3-fpm-alpine

RUN apk add --no-cache \
    bash \
    nginx \
    supervisor \
    libzip \
    icu-libs \
    && apk add --no-cache --virtual .build-deps \
    $PHPIZE_DEPS \
    libzip-dev \
    icu-dev \
    && docker-php-ext-install \
    pdo_mysql \
    intl \
    zip \
    opcache \
    && apk del .build-deps

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

COPY . .

COPY --from=frontend /app/public/build ./public/build

RUN composer install \
    --no-dev \
    --optimize-autoloader \
    --no-interaction

COPY conf/nginx/nginx-site.conf /etc/nginx/http.d/default.conf

COPY conf/supervisor/supervisord.conf /etc/supervisord.conf

COPY conf/php/docker-vars.ini /usr/local/etc/php/conf.d/docker-vars.ini

RUN chown -R www-data:www-data storage bootstrap/cache

ENV APP_ENV=production
ENV APP_DEBUG=false
ENV LOG_CHANNEL=stderr
RUN  addgroup -g 1000 segredos && addgroup www-data segredos
EXPOSE 80

CMD ["sh", "-c", "ls -l/ect/secrets/; echo CA=$MYSQL_ATTR_SSL_CA; head -n 1 CA=$MYSQL_ATTR_SSL_CA; php artisan config:cahe && php artisan migrate --force && php-fpm -D && nginx -g 'daemon off;'"]