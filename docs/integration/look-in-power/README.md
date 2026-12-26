# "Edit how they look" for the invented politicians (job 104)

Claude I, 26 December 2026.

![Her page in Power, how she begins, her new look opened again, and a man](look.webp)

- The page of each of the 77 invented politicians in Power has "Edit how they look", met or not (`power/PoliticiansTab.jsx`). It is the same button as in People; a man or a woman is asked once, and what is saved is kept as it is for anybody.
- `runtime/inPower/born.js` keeps a year of birth for each, made up to fit what is written of them. `canEditLook` reads it only while his records say nothing of their age; once they have a card, the card counts. Nobody else reads it, so nothing of it goes to his AI.
- The maker begins with somebody of that age and of that country.
- The 67 real ones aren't in it: no button here, no year. Their portrait is job 105.
- Scenes (`sceneGate`), the save and what his AI is sent are as they were.
