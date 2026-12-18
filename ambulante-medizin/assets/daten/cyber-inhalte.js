/* Cyber-Check: Inhalte. Texte, Fragen und Regeln für die Auswertung.
   Änderungen nur hier; die Seite liest diese Datei beim Laden. */
window.CYBER_INHALTE={
  fassung:'C-2026-12-08-01',
  standProgramm:'Stand der Angaben zum Sofortprogramm: Oktober 2026',
  fragen:[
    {id:'nis2',text:'Gilt Ihre Einrichtung nach NIS-2 als wichtige oder besonders wichtige Einrichtung?',
     optionen:[{wert:'bw',text:'Ja, besonders wichtig'},{wert:'w',text:'Ja, wichtig'},{wert:'nein',text:'Nein'},{wert:'wn',text:'Weiß nicht'}]},
    {id:'bsi',text:'Hat sich Ihre Einrichtung im BSI-Portal registriert?',
     optionen:[{wert:'ja',text:'Ja'},{wert:'nein',text:'Nein'},{wert:'ne',text:'Nicht erforderlich'},{wert:'wn',text:'Weiß nicht'}]},
    {id:'abs',text:'Liegt Ihnen eine Abschätzung Ihrer Sicherheitslücken und des Investitionsbedarfs vor?',
     optionen:[{wert:'ja',text:'Ja, belastbar'},{wert:'ansatz',text:'Erste Ansätze'},{wert:'nein',text:'Nein'}]},
    {id:'prog',text:'Kennen Sie das Sofortprogramm Cybersicherheit des Bundesministeriums für Gesundheit und die mögliche Förderung?',
     optionen:[{wert:'ja',text:'Ja'},{wert:'gehoert',text:'Davon gehört'},{wert:'nein',text:'Nein'}]},
    {id:'sa',text:'Haben Sie das kostenlose Self-Assessment des Bundesministeriums für Gesundheit schon durchgeführt?',
     optionen:[{wert:'ja',text:'Ja'},{wert:'nein',text:'Nein'}]}
  ],
  /* Einordnung nach Frage 1 */
  einordnung:{
    adressat:{wenn:['bw','w'],titel:'Voraussichtlich im Adressatenkreis, Förderrichtlinie steht aus',
      text:'Nach Ihrer Angabe fällt Ihre Einrichtung unter NIS-2. Damit gehört sie voraussichtlich zum Kreis der Einrichtungen, für die das Sofortprogramm Cybersicherheit gedacht ist. Ob und wie MVZ einbezogen werden, ist noch offen.'},
    klaeren:{wenn:['nein','wn'],titel:'Einstufung zuerst klären',
      text:'Ob Ihre Einrichtung nach NIS-2 als wichtige oder besonders wichtige Einrichtung gilt, entscheidet über Pflichten wie die Registrierung beim BSI und über eine mögliche Förderung. Diese Einstufung sollte zuerst geklärt werden.'}
  },
  /* Handlungsempfehlungen: erscheinen, wenn alle Bedingungen zutreffen */
  empfehlungen:[
    {id:'registrierung',wenn:[['nis2',['bw','w','wn']],['bsi',['nein','wn']]],
     titel:'Registrierung beim BSI klären',
     text:'Einrichtungen, die unter NIS-2 fallen, müssen sich beim Bundesamt für Sicherheit in der Informationstechnik registrieren. Prüfen Sie, ob das für Ihre Einrichtung gilt und ob die Registrierung erfolgt ist.'},
    {id:'registrierung2',wenn:[['nis2',['bw','w']],['bsi',['ne']]],
     titel:'Registrierung beim BSI prüfen',
     text:'Sie haben angegeben, dass Ihre Einrichtung unter NIS-2 fällt, eine Registrierung aber nicht erforderlich ist. Für Einrichtungen nach NIS-2 ist die Registrierung in der Regel Pflicht. Prüfen Sie diesen Punkt.'},
    {id:'abschaetzung',wenn:[['abs',['ansatz','nein']]],
     titel:'Sicherheitslücken und Investitionsbedarf abschätzen',
     text:'Eine belastbare Abschätzung zeigt, wo Ihre Einrichtung steht, welche Maßnahmen nötig sind und was sie kosten. Sie ist die Grundlage für die Planung und für einen späteren Förderantrag.'},
    {id:'programm',wenn:[['prog',['gehoert','nein']]],
     titel:'Sofortprogramm im Blick behalten',
     text:'Die wichtigsten Eckpunkte stehen unten. Sobald die Förderrichtlinie vorliegt, entscheidet eine gute Vorbereitung darüber, wie schnell Sie einen Antrag stellen können.'},
    {id:'selbsttest',wenn:[['sa',['nein']]],
     titel:'Kostenloses Self-Assessment des BMG nutzen',
     text:'Das Bundesministerium für Gesundheit bietet einen kostenlosen und anonymen Selbsttest an. Er ist kein Förderantrag und begründet keinen Anspruch auf Förderung, zeigt aber, wo Ihre Einrichtung steht.',
     link:{text:'Zum Self-Assessment des BMG',url:'https://cybersicherheit-gesundheitswesen.de/'}}
  ],
  keineEmpfehlung:{titel:'Gut vorbereitet',
    text:'Nach Ihren Angaben haben Sie die wichtigsten Schritte bereits erledigt. Sobald die Förderrichtlinie vorliegt, lohnt ein Abgleich Ihrer Maßnahmen mit den Förderbedingungen.'},
  programm:{titel:'Das Sofortprogramm Cybersicherheit in Kürze',
    absaetze:[
      'Das Bundesministerium für Gesundheit plant ein Sofortprogramm, das die IT-Sicherheit von Einrichtungen des Gesundheitswesens stärken soll, die unter NIS-2 fallen. Vorgesehen sind bis zu 1,84 Milliarden Euro bis zum Jahr 2029, vor allem für Einrichtungen entlang der akutstationären Versorgung.',
      'Gefördert werden sollen unter anderem Angriffserkennung, die Reaktion auf Sicherheitsvorfälle, Datensicherung und Wiederanlauf, der Aufbau eines Managementsystems für Informationssicherheit (ISMS) und Schulungen. Krankenhäuser sollen zweckgebundene Zuschläge erhalten, weitere Einrichtungen einen nicht rückzahlbaren Zuschuss beantragen können. Ob und wie MVZ einbezogen werden, ist offen.',
      'Eine Förderrichtlinie und ein Starttermin liegen noch nicht vor. Ein Rechtsanspruch auf Förderung besteht nicht; alle Angaben stehen unter Vorbehalt.'
    ]},
  hinweis:'Diese Einordnung ist eine erste Orientierung auf Grundlage Ihrer Angaben. Sie ersetzt keine rechtliche Prüfung und keine Prüfung der IT-Sicherheit.'
};
