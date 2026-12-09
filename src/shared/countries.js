"use strict";
// Gemeinsame Länderliste (Netflix-Länder, Auswahl)
var FC_COUNTRIES = [
  ["TR","Türkei"],["DE","Deutschland"],["AT","Österreich"],["CH","Schweiz"],["NL","Niederlande"],
  ["BE","Belgien"],["FR","Frankreich"],["IT","Italien"],["ES","Spanien"],["PT","Portugal"],
  ["GB","Vereinigtes Königreich"],["IE","Irland"],["PL","Polen"],["CZ","Tschechien"],["HU","Ungarn"],
  ["RO","Rumänien"],["BG","Bulgarien"],["GR","Griechenland"],["SE","Schweden"],["NO","Norwegen"],
  ["DK","Dänemark"],["FI","Finnland"],["US","USA"],["CA","Kanada"],["MX","Mexiko"],["BR","Brasilien"],
  ["AR","Argentinien"],["JP","Japan"],["KR","Südkorea"],["IN","Indien"],["AU","Australien"],
  ["NZ","Neuseeland"],["ZA","Südafrika"],["EG","Ägypten"],["AE","VAE"],["IL","Israel"],["UA","Ukraine"]
];
function fcFlag(cc) {
  return cc.toUpperCase().replace(/./g, c => String.fromCodePoint(127397 + c.charCodeAt(0)));
}
