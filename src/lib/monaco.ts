import { loader } from '@monaco-editor/react';
import * as monaco from 'monaco-editor';
import editorWorker from 'monaco-editor/editor/editor.worker?worker&inline';
import jsonWorker from 'monaco-editor/language/json/json.worker?worker&inline';
import cssWorker from 'monaco-editor/language/css/css.worker?worker&inline';
import htmlWorker from 'monaco-editor/language/html/html.worker?worker&inline';
import tsWorker from 'monaco-editor/language/typescript/ts.worker?worker&inline';

const globalScope = self as unknown as {
  MonacoEnvironment?: {
    getWorker: (_moduleId: string, label: string) => Worker;
  };
};

if (!globalScope.MonacoEnvironment) {
  globalScope.MonacoEnvironment = {
    getWorker(_moduleId: string, label: string) {
      if (label === 'json') return new jsonWorker();
      if (label === 'css' || label === 'scss' || label === 'less') return new cssWorker();
      if (label === 'html' || label === 'handlebars' || label === 'razor') return new htmlWorker();
      if (label === 'typescript' || label === 'javascript') return new tsWorker();
      return new editorWorker();
    }
  };
}

loader.config({ monaco });
