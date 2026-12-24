# Known issues

| Area | Current issue | Effect |
|---|---|---|
| Notifications | `NotificationBell` updates the local read state after a mark-read request without checking the error returned by `callApi`. | A failed write can appear successful until the next poll, normally within 30 seconds. |
| React effects | Six components suppress `react-hooks/set-state-in-effect`: AdminLayout, AiSettingsForm, TakeQuiz, AddLessonDialog, AddModuleDialog and AddResourceDialog. | Those effect updates are excluded from this lint rule. |
| Repository history | An earlier revision of the standalone provider demo contains a hard-coded provider credential. | The historical value remains retrievable. Revoke or rotate it with the provider. |
