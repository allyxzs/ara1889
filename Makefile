.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara1889 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara1889 demo

grafico:
	./bin/ara1889 grafico > assets/grafico.svg

serve:
	./bin/ara1889 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara1889 grafico > /tmp/ara1889-grafico-check.svg
	diff assets/grafico.svg /tmp/ara1889-grafico-check.svg
	./bin/ara1889 demo > /dev/null
	./bin/ara1889 plan exemplo/previsao.json > /dev/null

clean:
	rm -rf target node_modules dist __pycache__ tools/__pycache__ bin/.ara1889-bin
	find . -name __pycache__ -type d -prune -exec rm -rf {} + 2>/dev/null || true
