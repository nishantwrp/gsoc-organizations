const filters = {
  "The Apertium Project": "Apertium",
  "AOSSIE - Australian Open Source Software Innovation and Education": "AOSSIE",
  "AOSSIE - The Australian National University's Open-Source Software Innovation and Education":
    "AOSSIE",
  "Berkman Center for Internet and Society":
    "Berkman Klein Center for Internet and Society",
  "Berkman Klein Center for Internet & Society at Harvard University":
    "Berkman Klein Center for Internet and Society",
  "Berkman Klein Center for Internet and Society at Harvard University":
    "Berkman Klein Center for Internet and Society",
  "CiviCRM LLC": "CiviCRM",
  Ceph: "Ceph Foundation",
  "Debian Project": "Debian",
  "Digital Impact Alliance": "Digital Impact Alliance (DIAL) at UN Foundation",
  "FOSSology Project": "FOSSology",
  "GENIVI Development Platform": "GENIVI Alliance",
  KDE: "KDE Community",
  "Liquid Galaxy Project": "Liquid Galaxy project",
  "OSGeo - The Open Source Geospatial Foundation": "OSGeo",
  "GFOSS - Open Technologies Alliance": "Open Technologies Alliance - GFOSS",
  "Open Technologies Aliance - GFOSS": "Open Technologies Alliance - GFOSS",
  "Open Roberta Lab": "Open Roberta",
  "Zulip Open Source Project": "Zulip",
  "Xi Editor Project": "Xi Editor",
  "VideoLAN / VLMC Project": "VideoLAN",
  "The syslog-ng project.": "syslog-ng",
  "The syslog-ng project": "syslog-ng",
  "The Eclipse Foundation": "Eclipse Foundation",
  "shogun.ml": "Shogun",
  "Shogun Machine Learning Toolbox": "Shogun",
  Robocomp: "RoboComp",
  "Apache Software Foundation": "The Apache Software Foundation",
  "Cloud Native Computing Foundation (CNCF)": "CNCF",
  GNOME: "GNOME Foundation",
  "GNU Mailman": "GNU Mailman Project",
  "Kodi Foundation": "Kodi",
  "Biomedical Informatics, Emory University":
    "Department of Biomedical Informatics, Emory University",
  "Department of Biomedical Informatics (BMI), Emory University School of Medicine":
    "Department of Biomedical Informatics, Emory University",
  "OpenMS Inc": "OpenMS",
  "Systers, an Anita Borg Institute Community": "Systers Community",
  "Systers, an Anita Borg Institute community": "Systers Community",
  "TARDIS-SN": "TARDIS RT Collaboration",
  "TARDIS SN": "TARDIS RT Collaboration",
}

const filter = name => {
  const trimmed = name.trim()
  if (Object.hasOwn(filters, name)) {
    return filters[name]
  }
  if (Object.hasOwn(filters, trimmed)) {
    return filters[trimmed]
  }

  return trimmed
}

module.exports = {
  filter,
  filters,
}
