# Systems Engineering · Version 2

Systems Engineering turns a rough project idea into an editable AI prompt and a *programma van eisen* (PvE). It asks one multiple-choice question at a time. The commissioner chooses what counts as success.

## Using Systems Engineering

1. Open [version 2](https://y87cbw5jrm-svg.github.io/systems-engineering/v2/) or [download the ZIP](https://github.com/y87cbw5jrm-svg/systems-engineering/archive/refs/heads/main.zip), extract it and open **v2/index.html** in a browser. Enter an idea or choose one of the examples, then select **Start brief**. Plain text and Markdown notes are accepted up to 8,000 characters in total.
2. Choose an answer or write your own. Use **Add a detail** for exceptions, thresholds and examples. Under requirements, select only the conditions that would make you reject an otherwise excellent proposal.
3. Use **View brief** to inspect decisions. A label identifies details recognised in your initial description. You can change them, including the project type.
4. Review the brief and change the suggested acceptance checks where necessary. **Ask another question** can explore your references, a potential failure, scope or another design choice. If you want to see alternatives, choose the comparison option during the interview.
5. Confirm the result, edit the prompt if needed, and copy it into your AI of choice. You can also download Markdown or use the print control to save a PDF. Supply the actual files referenced in the brief when you hand it over.

To use the keyboard, press 1–9 on a question to select a choice. Enter advances from the question. Use Ctrl or Command with Enter inside a text field to continue. Tab and the arrow keys work on the form controls.

### How it decides to stop

Systems Engineering keeps the original request and checks for a deliverable, intended audience, purpose, direction, requirements, limits, preferences and acceptance evidence. A clearly labelled detail can remove a question. Vague starting ideas, newly added requirements without checks, source restrictions and requests to compare approaches can introduce follow-ups. The review can be extended as often as needed.

Try “Make me an app”. If you choose a personal productivity tool, Systems Engineering asks which task it should make easier. Compare that with “Build a working app for busy parents so that they can split school runs”. The second request answers several questions already. Look for **From your idea** on the review screen to check Systems Engineering’s interpretation. Corrections take precedence in the prompt.

The checks catch empty answers and some incompatible numeric bounds. They cannot establish that two statements about taste, intent or scope are compatible. You have the final decision. The interview and automatic recognition of details are designed for English. Systems Engineering does not execute or send the final prompt to another AI.

### Storage and privacy

**My briefs** stores drafts and finished prompts in this browser’s local storage. They are unencrypted and specific to that browser profile and origin. Some browsers block storage for local files. Keep a downloaded copy of important work. Deleting a brief removes its local record. Clearing site data can remove all briefs. Avoid confidential material on shared devices.

The standalone HTML contains the built-in interview, typeface, icons and artwork. It needs no account, API key, installation or network request. The local Python server can optionally use a language model running on your own machine. It receives a short excerpt of the project and selected answers to propose a relevant question. Its output can be replaced. The server does not save project records or send them to an external model provider. Suggestions can be mistaken.

## Running the source

Python 3.11 or later is sufficient for the built-in interview. Run these commands from the directory containing `build.py` (the `v2` directory in this repository).

```sh
python build.py
HOST=127.0.0.1 PORT=3000 python serve.py --offline
```

Open `http://127.0.0.1:3000/` on that machine. The single-file build is `dist/Systems-Engineering.html`. The server uses the live source files. Rebuild the standalone file after editing. The build also updates `v2/index.html`, the file served by GitHub Pages. The server binds to loopback by default. This small development server does not implement public hosting or authentication.

### Optional local suggestions

The optional model weights are separate from this download. The following Linux instructions require curl, a C++ toolchain and network access during installation. The model needs roughly 2.5 GB of disk space and several GB of memory. The built-in question engine remains available if inference is turned off or a request fails.

```sh
python -m venv .engine/env
CC=gcc CXX=g++ CMAKE_BUILD_PARALLEL_LEVEL=2 CMAKE_ARGS="-DGGML_NATIVE=ON -DLLAMA_CURL=OFF" .engine/env/bin/python -m pip install llama-cpp-python==0.3.17
python build/model.py
HOST=127.0.0.1 PORT=3000 .engine/env/bin/python serve.py
```

The download script verifies the SHA-256 digest of the Q4_K_M GGUF build of [Qwen3-4B-Instruct-2507](https://huggingface.co/unsloth/Qwen3-4B-Instruct-2507-GGUF). The underlying model is by Qwen and published under Apache 2.0. No model weights ship in the source archive. There are no analytics or external scripts.

### Checks

Run `node --test tests/core.cjs` for the interview and prompt tests. Browser checks use Python Playwright, PyMuPDF and Chromium at `/usr/bin/chromium` with the preview running on port 3000. Run `python tests/browser.py` for the main workflows. For `python tests/accessible.py`, provide axe-core’s `axe.min.js` at `build/axe.min.js`. The test reports automated findings, which cover only part of web accessibility.

Run `python tests/standalone.py` to test the bundled file with the network disabled and its initial document supplied by Playwright. Run `python tests/live.py` with the optional model running to exercise both early and late suggestions. Use `python build/pack.py` to rebuild the archive.

### Look

Systems Engineering looks like the [Agent harness](https://github.com/y87cbw5jrm-svg/agent-harness), [Meeting](https://github.com/y87cbw5jrm-svg/blind-round) and [Wicked Problems](https://github.com/y87cbw5jrm-svg/wicked-problems). The five parts of a brief are stations on a red line, and the question hangs from the part it belongs to. Each part has one colour, always next to its icon or its name: Project is blue, Purpose pink, Requirements yellow, Priorities lilac and Review mint. The colours are defined at the top of `src/style.css`, the faces and the line are drawn in `src/art.js`. The page follows the light or dark setting of the device.

The typeface is Instrument Sans, under the SIL Open Font Licence. The icons are from [Lucide](https://lucide.dev), under the ISC and MIT licences. All three licences are included in the assets and in the HTML.

### Method

The interview applies the distinction between requirements and wishes in N. F. M. Roozenburg and J. Eekels, *Product Design: Fundamentals and Methods* (1995), especially pp. 131–155. The app and its decisions about when to ask questions are an independent implementation.
