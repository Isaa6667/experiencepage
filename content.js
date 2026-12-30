// THIS IS THE ONLY FILE YOU NEED TO EDIT.
//
// To add something: copy a line, paste it underneath, change the words, save, refresh the page.
// Keep the "quotes" around text and the comma at the end of each line.
// Pictures: put the file in the images folder, then write its name, like "my-build.png".
// A section with nothing in it is hidden automatically.

const site = {
  name: "My experience",
  headline: "", // optional big heading, the word in *stars* is shown in blue
  intro: "Developing on Roblox since 2020. Making Discord bots since 2022.",

  // Contact buttons at the bottom of the page.
  contact: [
    { text: "Discord", username: "isaac_not_defined" },
    { text: "GitHub", link: "https://github.com/Isaa6667" },
    // { text: "Discord server", link: "https://discord.gg/YOUR-INVITE" },
    // { text: "Roblox profile", link: "https://www.roblox.com/users/YOUR-ID/profile" },
  ],

  services: [
    { title: "Scripting", text: "Luau for Roblox games, including a configurable anti-cheat. Prices depend on the job." },
    { title: "Building", text: "Exteriors are my strongest area, and I build interiors too." },
    { title: "Modelling", text: "I can make some of the models your game needs." },
    { title: "Discord bots", text: "Custom bots, including staff management. I'm currently working on a product whitelisting bot." },
    { title: "Web interfaces for buildings", text: "Browser-based interfaces that go with the buildings I make." },
    { title: "Complex web apps", text: "Bigger sites with a lot of moving parts." },
  ],

  // Short list under the service cards.
  extras: [
    "Fire alarm installation",
    "Lift installation",
    "Lighting",
    "Stage and event building",
    "Event organising",
    "Discord server setup",
  ],

  builds: [
    { image: "beer-garden.webp", title: "The Riverbank Inn, beer garden" },
    { image: "bar.webp", title: "Pub bar" },
    { image: "carvery.webp", title: "The Riverbank Inn, carvery" },
    { image: "street.webp", title: "Street at night" },
    { image: "motorway.webp", title: "Motorway incident" },
    { image: "lecture-room.webp", title: "Tiered seating room" },
    { image: "games-room.webp", title: "Games room" },
    { image: "kitchen.webp", title: "The Riverbank Inn, kitchen" },
    { image: "office.webp", title: "The Riverbank Inn, office" },
  ],

  // Scripts, bots and websites. "image" and "link" are optional.
  projects: [
    { title: "Anti-cheat", text: "Checks for speed, teleporting, flying, auto-clickers and more. It can log exploiters, kick them and skip whitelisted admins.", image: "anti-cheat.webp" },
    { title: "Staff management bot", text: "Records staff changes in Discord. This one is a test on my own account.", image: "discord-bot.webp" },
    // { title: "My website", text: "What it does.", image: "my-website.png", link: "https://example.com" },
  ],

  // Developer experience.
  experience: [
    { group: "Roblox developer", role: "Since 2020" },
    { group: "Discord bot developer", role: "Since 2022" },
    { group: "Freshly Shopping", role: "Developer" },
    { group: "Ryanair", role: "Lead Engineer" },
    { group: "Virgin Atlantic", role: "Lead Engineer" },
    { group: "Warwick Grammar School", role: "Premises Manager" },
    { group: "Suffield Academy", role: "Site Manager" },
    { group: "Oakwood Academy", role: "Site Staff" },
  ],

  // Real reviews from people you've worked for. Hidden until you add one.
  reviews: [
    // { quote: "What they said.", from: "Their name" },
  ],
};
