/* 문학 용어 카드: term | 한국어 | 뜻 // meaning | 예 */
(function (G) {
  const MS = G.MS;
  MS.terms = `
theme | 주제 | 작품이 삶에 대해 말하는 생각 // a message about life that a text develops | Fear of others can become its own prison.
irony | 아이러니 | 기대와 실제가 어긋남 // a gap between what is expected and what happens | A locksmith is locked out of his own house.
dramatic irony | 극적 아이러니 | 독자는 알지만 인물은 모르는 상황 // the audience knows something that a character does not | We know that Juliet is alive, but Romeo does not.
verbal irony | 언어적 아이러니 | 말과 실제 뜻이 반대 // saying the opposite of what is meant | “Lovely weather,” he said in the storm.
motif | 모티프 | 작품에서 되풀이되는 이미지나 생각 // an image or idea that repeats through a text | Blood appears again and again in Macbeth.
symbolism | 상징 | 사물이 더 큰 뜻을 나타냄 // the use of an object to stand for a larger idea | An empty chair stands for a lost grandmother.
metaphor | 은유 | like, as 없이 하는 비유 // a comparison without like or as | Life is a walking shadow.
simile | 직유 | like나 as를 쓰는 비유 // a comparison that uses like or as | Every sentence felt like a stone.
personification | 의인화 | 사물에 사람의 행동을 줌 // giving human actions to things | The snow came down on careful feet.
hyperbole | 과장법 | 강조하려고 크게 부풀림 // strong exaggeration for effect | I have told you a million times.
imagery | 심상 | 감각을 일으키는 묘사 // language that appeals to the senses | Rain pattered dismally against the panes.
alliteration | 두운 | 첫소리를 되풀이함 // repeating the first sound of nearby words | Full fathom five thy father lies.
allusion | 인유 | 다른 작품이나 사건을 넌지시 가리킴 // an indirect reference to another text or event | He met his Waterloo in the final exam.
foreshadowing | 복선 | 뒤에 올 일을 미리 암시함 // a hint about what will happen later | The best door on the street had five locks.
juxtaposition | 병치 | 대조되는 것을 나란히 놓음 // placing two different things side by side | A wedding dance beside a quiet funeral.
antithesis | 대조법 | 반대되는 생각을 비슷한 문장 구조로 맞세움 // opposing ideas in a balanced structure | We praise creativity, and we schedule every hour.
paradox | 역설 | 모순 같지만 진실을 담은 말 // a statement that seems impossible but holds truth | Less is more.
oxymoron | 모순 어법 | 반대되는 두 단어를 붙임 // two opposite words placed together | a deafening silence
tone | 어조 | 글쓴이의 태도 // the writer’s attitude toward the subject | respectful, bitter, playful, solemn
mood | 분위기 | 독자가 느끼는 감정 // the feeling a text creates in the reader | tense, peaceful, gloomy, hopeful
diction | 어휘 선택 | 작가가 고른 단어 // the writer’s choice of words | “wretch” instead of “creature”
syntax | 문장 구조 | 단어를 문장으로 배열하는 방식 // the arrangement of words in sentences | A long sentence that saves the main event for the end.
connotation | 함축 | 단어에 따라오는 느낌 // the feeling that a word carries | “Home” feels warmer than “house.”
protagonist | 주인공 | 이야기를 이끄는 중심 인물 // the main character | Hamlet is the protagonist of the play.
antagonist | 적대자 | 주인공과 맞서는 인물이나 힘 // a person or force that opposes the main character | The storm is the antagonist in a survival story.
foil | 대조 인물 | 비교되어 주인공을 돋보이게 하는 인물 // a character who highlights another by contrast | A bold friend makes a shy hero seem shyer.
narrator | 서술자 | 이야기를 들려주는 목소리 // the voice that tells the story | “I knew the pause.”
soliloquy | 독백 | 인물이 혼자 생각을 말함 // a speech in which a character thinks aloud alone | To be, or not to be: that is the question.
tragic flaw | 비극적 결함 | 주인공을 몰락하게 하는 성격 // a weakness that leads to a hero’s downfall | Macbeth’s ambition destroys him.
climax | 절정 | 긴장이 가장 높은 순간 // the moment of highest tension | The wind closes the door behind him.
stereotype | 고정관념 | 한 집단에 대한 지나치게 단순한 생각 // an oversimplified idea about a group | calling every athlete “born to run”
oral tradition | 구전 전통 | 말로 이야기와 지식을 전함 // passing on stories and knowledge by speaking | Stories that carry history, law and guidance.
ethos | 에토스 | 말하는 사람의 믿음직함으로 설득 // persuasion through trust in the speaker | As a nurse for ten years, I have seen this.
pathos | 파토스 | 감정으로 설득 // persuasion through emotion | Imagine a child who waits alone.
logos | 로고스 | 논리와 자료로 설득 // persuasion through logic and evidence | Sixty-one of ninety students sleep too little.
thesis | 논지 | 에세이가 증명하려는 주장 // the main claim that an essay proves | Shelley shows that power is temporary.
`.trim().split('\n').map(l => { const [w, ko, d, ex] = l.split(' | '); return { w, ko, d: MS.two(d), ex }; });
})(typeof window !== 'undefined' ? window : globalThis);
