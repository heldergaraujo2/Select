# Age of Aether · Vigília das Cinzas

Lobby de seleção em 3D para sete personagens fictícios, na abadia em ruínas. O protótipo roda no navegador e contém modelos, materiais, animações, interface e efeitos em um único HTML. **Conectar** encena a travessia até o Bastião de Cinzas. A conta é simulada. O protótipo ainda não acessa o servidor e não inclui um projeto Unreal.

## Como abrir

Se você já tem o arquivo **Select.html**, baixe-o e abra-o no Chrome ou Edge com aceleração gráfica. Pode usá-lo offline. Prefira a tela na horizontal.

Para gerar o arquivo a partir do código, extraia o ZIP inteiro do GitHub ou clone o repositório. Em um Windows com Python 3.10 ou mais recente, abra **Abrir.cmd**. Também pode executar estes comandos no PowerShell, na raiz do projeto.

~~~powershell
py -3 .\compilar.py
Start-Process .\out\Select.html
~~~

Em Linux ou macOS, execute `python3 compilar.py` e abra `out/Select.html`. O empacotador usa a biblioteca padrão. Não há etapa de download ou servidor HTTP.

## Controles

- Clique em um guerreiro ou no nome. As teclas 1 a 7 seguem a ordem da esquerda para a direita. Também pode usar as setas e Enter.
- No acampamento, use as setas ou clique em um dos seis companheiros para mudar o foco. O guerreiro anterior assume o lugar de quem saiu.
- Passe o ponteiro sobre o guerreiro em destaque para girar. Afaste o ponteiro para voltar à frente. Use a roda do mouse para aproximar e afastar, ou o botão **Girar 360°** para uma volta.
- Clique em uma das oito peças no painel para apresentá-la. **Saudação** toca a animação de continência. Os ícones no alto controlam o som e a tela cheia.
- **Conectar** inicia a virada, a caminhada e a passagem pelo portal, sob os aplausos dos seis companheiros. **Esc** ou **Voltar à seleção** retorna à formação.

## Direção e animação

Os sete guerreiros usam variações de uma base esquelética com elmos, materiais, proporções, armas, proteções e asas próprios. Ao selecionar alguém, os outros se distribuem em seis postos. Um senta no alto da rocha, um cruza os braços junto dela, um aplaude, um ajusta a armadura e dois sentam perto do fogo. Um dos sentados também limpa a arma. Assim os sete papéis cabem nos seis companheiros.

A abertura das asas varia com a pose. O código calcula extremos da geometria de cada asa, projeta esses pontos e os elmos com a câmera corrente e reduz a envergadura quando necessário. Essa proteção é voltada à leitura das cabeças na formação e durante a inspeção. Não é uma simulação de colisão de cada pena, arma ou parte de tecido durante as trocas.

O fogo usa uma textura animada de 64 quadros, com canais de temperatura, combustível e fuligem. O portal usa shader, luz e partículas. Os efeitos sonoros são sintetizados localmente e começam desativados.

## Edição

- `app/base.js` contém a ficha dos personagens. `atores.js` monta o esqueleto e as peças. `forja.js` constrói os complementos e acessórios.
- `app/abadia.js` monta o cenário. `efeitos.js` controla os efeitos visuais. `movimento.js` trata de poses, caminhos e asas. `controle.js` gerencia câmera, seleção, áudio e transições.
- `app/lobby.html` e `app/lobby.css` definem a interface. Execute novamente o empacotador depois de editar.
- A primeira compilação materializa os recursos em `data/` e as dependências JavaScript em `vendor/`. As próximas preservam arquivos já extraídos para permitir ajustes locais. Ao atualizar um pacote, renomeie antes os arquivos extraídos modificados que queira guardar e remova apenas as cópias antigas correspondentes para extraí-las de novo.
- `assets/templario.glb` contém a base com esqueleto. `assets/reliquias.bin` usa o índice `data/reliquias.json`. `assets/cenario.zip` inclui os objetos 3D importados. `assets/oficina.zip` inclui mapas de material, fontes, atlas e bibliotecas.
- `tools/fogo.py` regenera o atlas de fogo com NumPy, SciPy e ImageMagick. `qa/miniaturas.cjs` recria os ícones a partir do HTML compilado. São ferramentas opcionais. Recompile para incorporar os atlas novos.

## Verificação

Para desenvolver, instale Node.js e rode os testes opcionais após gerar o HTML.

~~~sh
npm install --no-save --no-package-lock playwright
npx playwright install chromium
node qa/verificar.cjs
node qa/conferir.cjs
~~~

O primeiro teste carrega os recursos no Chromium e avança o relógio de animação sem rasterizar cada quadro. Verifica sete seleções, 56 apresentações, sete travessias, as poses de aplauso e a distância projetada entre amostras de asas e os centros dos elmos. O segundo renderiza a formação, o foco, as asas e a travessia no Chromium com SwiftShader e grava imagens temporárias em `qa/tmp/`. Ambos sinalizam erros de página e requisições HTTP. Defina `CHROME_PATH` para usar outro executável Chromium. Os testes não medem o desempenho de uma placa de vídeo física.

## Recursos e créditos

Modelos e materiais do [Poly Haven](https://polyhaven.com/license), CC0. As malhas foram empacotadas em GLB com mapas recompactados para uso local. O arquivo [fontes.json](tools/fontes.json) registra caminho, SHA-256 de origem, URL do arquivo e espelho consultado para cada entrada.

- [Fogueira](https://polyhaven.com/a/stone_fire_pit), [rocha](https://polyhaven.com/a/rock_07), [rochas com musgo](https://polyhaven.com/a/rock_moss_set_01) e [portão](https://polyhaven.com/a/large_castle_door).
- [Estoque](https://polyhaven.com/a/antique_estoc) e [maça](https://polyhaven.com/a/ornate_medieval_mace).
- [Piso de pedra](https://polyhaven.com/a/stone_floor), [ardósia](https://polyhaven.com/a/slate_floor_02), [blocos](https://polyhaven.com/a/stone_block_wall) e [muro rústico](https://polyhaven.com/a/rustic_stone_wall).

Three.js e seus complementos usam a [licença MIT](vendor/three-LICENSE.txt). As fontes [Cormorant Garamond](vendor/cormorant-garamond-OFL.txt) e [Jost](vendor/jost-OFL.txt) usam a SIL Open Font License. Os textos acompanham a versão portátil. Os créditos CC0 acima se aplicam apenas aos recursos indicados.
