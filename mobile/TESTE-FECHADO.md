# DomesticQuest · Android

O perfil closed gera um Android App Bundle para a loja. O preview gera APK para instalação direta. O identificador é com.domesticquest.app. A versão local é 1.0.0, código 1. Confirmar o maior código usado antes do primeiro envio e incrementar a cada novo pacote. Manter a chave de upload existente. Não usar a chave de debug.

## Pré-requisitos

- O ponto de entrada local/entry.tsx usa AsyncStorage. A versão inicial dispensa conta e API. O código antigo permanece separado.
- Verificar o projeto EAS, o proprietário, a assinatura e a cota gratuita antes de iniciar qualquer build.
- O .easignore exclui o Android gerado para o EAS executar o prebuild.

## Verificação local

Para o APK de teste no Windows, use uma pasta curta para o projeto, o SDK e GRADLE_USER_HOME. Após o prebuild, configure no bloco android de app/build.gradle o diretório de trabalho do CMake em uma pasta curta fora de build. O teste usou externalNativeBuild { cmake { buildStagingDirectory file('Q:/dq-cxx') } } e defaultConfig { externalNativeBuild { cmake { arguments '-DCMAKE_OBJECT_PATH_MAX=220' } } }. Use a unidade temporária apenas enquanto estiver mapeada. Na pasta android, rode gradlew.bat :app:assembleRelease "-PreactNativeArchitectures=arm64-v8a,armeabi-v7a". A assinatura de teste serve apenas à instalação local.

```powershell
npm.cmd ci
node --test local/tasks.test.mjs
node_modules/.bin/tsc.cmd --noEmit
node_modules/.bin/eslint.cmd local --quiet
node_modules/.bin/expo.cmd prebuild --platform android --no-install
node_modules/.bin/expo.cmd export --platform android --output-dir dist/verification
```

O export valida a compilação JavaScript. Para enviar à loja, depois das verificações e da autorização de build remoto, executar na pasta mobile com EAS CLI autenticada.

```powershell
eas build --platform android --profile closed
```

## Critérios de liberação

- [ ] Instalar em aparelho Android e usar em modo avião. Criar tarefas, concluir, encerrar o app, reabrir e conferir que o saldo não duplica.
- [ ] Testar o cancelamento e a confirmação da exclusão. Verificar perda de dados após desinstalar e a estratégia de exportação.
- [ ] Auditar o pacote final, os SDKs e o tráfego. Confirmar a declaração de dados e publicar a política de privacidade.
- [ ] Revisar certificado de upload, código de versão, manifesto final, permissões e compatibilidade com páginas de 16 KB. Testar o pacote em aparelho real. Não enviar o bundle JS como AAB.
- [ ] Quando o Play Console liberar a criação, cadastrar o app, configurar a faixa fechada e convidar os participantes. Manter no mínimo 12 inscritos continuamente por 14 dias antes de solicitar produção. Registrar feedback e correções.

Referências [EAS](https://docs.expo.dev/eas/environment-variables/) · [API alvo](https://developer.android.com/google/play/requirements/target-sdk) · [Exclusão de conta](https://support.google.com/googleplay/android-developer/answer/13327111?hl=pt-BR) · [Segurança dos dados](https://support.google.com/googleplay/android-developer/answer/10787469?hl=pt-BR) · [Teste fechado](https://support.google.com/googleplay/android-developer/answer/14151465?hl=pt-BR)
