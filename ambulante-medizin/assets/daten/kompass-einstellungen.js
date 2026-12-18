/* Ambulant-Kompass: Einstellungen für den Betrieb.
   Bei der Inbetriebnahme wird nur diese Datei angepasst. */
window.KOMPASS_EINSTELLUNGEN={
  /* 'test': nichts wird gesendet, Testhinweise und Testwerte sichtbar.
     'live': Echtbetrieb, Antworten werden an sendenAn übermittelt. */
  modus:'test',
  /* Adresse der Schnittstelle, die die Antworten als JSON annimmt,
     z. B. Power Automate mit dem Auslöser „Beim Empfang einer HTTP-Anforderung“ */
  sendenAn:'',
  /* Eigenes Postfach „Ambulante Medizin“; erscheint auf der Seite als Kontakt */
  kontaktEmail:'',
  /* Adresse, die Gesprächsanfragen aus dem Formular annimmt; leer: es gilt sendenAn */
  anfrageAn:'',
  /* Cyber-Check (#cyber): Adresse für die Kontaktdaten; leer: es gilt sendenAn */
  cyberSendenAn:'',
  /* Unterseite mit Vorgehen und häufigen Fragen zum Sofortprogramm; leer: Schaltfläche ausgeblendet */
  cyberInfoLink:'https://klinik-foerdercheck.de/cyber/#wmc',
  datenschutzLink:'',
  impressumLink:'',
  /* Fassung der Fragebögen; wird mit jeder Antwort gespeichert */
  fassung:'K-2026-12-08-03'
};
