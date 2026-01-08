#!/bin/sh
set -e

echo "🚀 Starting TSA Backend in production mode..."

# Aguarda um pouco para garantir que tudo está pronto
sleep 2

# Executa migrations
echo "📦 Running database migrations..."
npx typeorm migration:run -d ./dist/data-source.js || {
    echo "❌ Migration failed!"
    exit 1
}

echo "✅ Migrations completed successfully"

# Executa seed de ícones (se não houver ícones no banco)
echo "🌱 Running icons seed..."
node dist/seeds/icons.seed.js || {
    echo "⚠️  Seed failed or icons already exist (continuing anyway...)"
}

# Inicia a aplicação
echo "🌟 Starting NestJS application..."
exec node dist/main

