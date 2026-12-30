const lines=[
 [
  "Ediseu",
  "კოშკის ზარი რეკავს. იქ ხომ წლებია არავინ ცხოვრობს. ვინ მოდის გზაზე?",
  "The watchtower bell. No one has lived there for years. Who’s coming up the road?"
 ],
 [
  "Stranger",
  "შენ უკანასკნელი მცველი ხარ. აიღე მამისეული მედალიონი. კოშკში რუკას იპოვი.",
  "You are the last guardian. Take your father’s medallion. The map is in the tower."
 ],
 [
  "Ediseu",
  "მამაჩემის ხელწერაა. შვიდი ბეჭედი. პირველი კოლხეთის ტყეშია.",
  "My father’s hand. Seven seals. The first lies in the forests of Colchis."
 ],
 [
  "Saba",
  "ედისეუ! შენს კვალს მოვყევი. კარგი ამბავი მაქვს. ეს მგლის კვალი არ არის.",
  "Ediseu! I followed your trail. Good news, my friend. Those aren’t wolf tracks."
 ],
 [
  "Ediseu",
  "და ცუდი?",
  "And the bad news?"
 ],
 [
  "Saba",
  "მგელი რომ ყოფილიყო, უკეთესი იქნებოდა.",
  "We’d be better off if they were."
 ],
 [
  "Devi",
  "მცველის შვილო, აქ რას ეძებ?",
  "Son of the guardian, what do you seek here?"
 ],
 [
  "Devi",
  "ჩვენც მცველები ვართ. არდაზი ჯაჭვებს ამსხვრევს. იპოვე ოქროს ქალაქი.",
  "We too are guardians. Ardazi is breaking the chains. Find the city of gold."
 ],
 [
  "Saba",
  "შეხედე, რუკაზე ახალი გზა გამოჩნდა. ვანისკენ მივდივართ, მეგობარო.",
  "Look, a new road on the map. We’re going to Vani, my friend."
 ],
 [
  "Ediseu",
  "საბა, წინ წადი. მე ზურგს გაგიმაგრებ.",
  "Go ahead, Saba. I’ll watch your back."
 ],
 [
  "Ediseu",
  "მედალიონი უნდათ. აქედან ცოცხალი უნდა გავაღწიო.",
  "They want the medallion. I have to get out of here alive."
 ]
];
const chapterNames=[
 ['Meet the King · Sector 3','შეხვდი მეფეს · სექტორი 3'],['The Forgotten Canyon','დავიწყებული კანიონი'],['The Forest of Dali','დალის ტყე'],['The Black Sea Coast','შავი ზღვის სანაპირო'],['The City of Gold','ოქროს ქალაქი'],['The Siege of Gonio','გონიოს ალყა'],['The Mountain of Amirani','ამირანის მთა'],['The Final Battle','უკანასკნელი ბრძოლა'],['The Fate of Georgia','საქართველოს ბედი']
];
const extraDialogue=[
 ['King','არდაზი ამირანის ჯაჭვების გაწყვეტას ცდილობს. იპოვე დაკარგული ბეჭდები და დაიცავი სამეფო.','Ardazi seeks to break Amirani’s chains. Find the lost seals and protect our kingdom.'],
 ['Saba','ეს ნიშანია. კანიონის წყლებში მეორე ბეჭედი იმალება.','This is the mark. The canyon waters conceal the second seal.'],
 ['Dali','მოგზაურო, დაიცავი ჩემი ტყე. ბეჭედი მხოლოდ ღირსეულს ეკუთვნის.','Wanderer, protect my forest. The seal belongs only to the worthy.'],
 ['Fisherman','ზღვამ ძველი ტაძრის ნამსხვრევები გამორიყა. არდაზი ოქროს საწმისს ეძებს.','The sea has cast up relics from an old temple. Ardazi seeks the Golden Fleece.'],
 ['Ediseu','ოქროს ქალაქში ბოლო ბეჭედი ვიპოვეთ. სამეფოში უნდა დავბრუნდეთ.','We found the final seal in the City of Gold. We must return to the kingdom.'],
 ['King','შენ სამეფო გადაარჩინე. ახლა მთაზე ადი. ამირანის ბედი შენზეა დამოკიდებული.','You have saved the kingdom. Ascend the mountain. Amirani’s fate rests in your hands.'],
 ['Saba','მთის გულში ჯაჭვები ირღვევა. შენთან ვარ, მეგობარო.','The chains are breaking within the mountain. I am with you, my friend.'],
 ['Ediseu','არდაზი დამარცხებულია. ახლა ამირანის ბედი უნდა გადავწყვიტოთ.','Ardazi is defeated. Now we must decide Amirani’s fate.'],
 ['Amirani','შენი არჩევანი საქართველოს ბედს განსაზღვრავს.','Your choice will determine the fate of Georgia.']
];
lines.push(...extraDialogue);
