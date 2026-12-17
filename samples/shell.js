// Puts the side menu on a system sample, from <body class="app" data-name="Contoh Mart"
// data-menu="Stock,Products,Reports" data-on="Stock">. The values are the sample's own; nothing is typed in.
{
  const { name, menu, on } = document.body.dataset;
  const aside = document.createElement("aside");
  const logo = Object.assign(document.createElement("div"), { className: "logo" });
  logo.append(Object.assign(document.createElement("i"), { textContent: name.split(" ").pop()[0] }), name);
  const list = document.createElement("ul");
  for (const item of menu.split(",")) list.append(Object.assign(document.createElement("li"), { textContent: item, className: item === on ? "on" : "" }));
  aside.append(logo, list);
  document.body.prepend(aside);
}
