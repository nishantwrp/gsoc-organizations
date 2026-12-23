.PHONY: api

api:
	yarn install && \
	npx redocly build-docs api/openapi.yml -t api/template.hbs -o redoc-static.html && \
	rm -rf api-dist && \
	mkdir api-dist && \
	cp redoc-static.html api-dist/index.html && \
	rm redoc-static.html && \
	cp api/data/* api-dist/ && \
	node scripts/generate-data.js && \
	mv organizations.json api-dist && \
	npx prettier --write api-dist/organizations.json && \
	cp public/images/logo.png api-dist/logo.png && \
	cp public/images/favicon.ico api-dist/favicon.ico
