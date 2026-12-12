const TRANSLATION = {
  titles: {
    error: 'Σφάλμα',
    noTokenSelected: 'Δεν επιλέχθηκε πιόνι',
    tokenError: 'Σφάλμα πιονιού',
    missingDirection: 'Λείπει η κατεύθυνση',
    invalidDirection: 'Μη έγκυρη κατεύθυνση',
    missingState: 'Λείπει η κατάσταση',
    invalidState: 'Μη έγκυρη κατάσταση',
    missingAction: 'Λείπει η ενέργεια',
    invalidAction: 'Μη έγκυρη ενέργεια',
    accessDenied: 'Άρνηση πρόσβασης',
    invalidValue: 'Μη έγκυρη τιμή',
    unknownCommand: 'Άγνωστη εντολή',
    moveError: 'Σφάλμα μετακίνησης',
    macroExists: 'Η μακροεντολή υπάρχει ήδη',
    macroInstalled: 'Η μακροεντολή εγκαταστάθηκε',
    invalidUsage: 'Μη έγκυρη χρήση',
    profileAssigned: 'Το προφίλ ανατέθηκε',
    profileRemoved: 'Το προφίλ αφαιρέθηκε',
    unknownProfile: 'Άγνωστο προφίλ',
    configuration: 'Ρυθμίσεις',
    settingsReset: 'Επαναφορά ρυθμίσεων',
    scriptReady: 'Το Mod είναι έτοιμο',
    versionInfo: 'Πληροφορίες έκδοσης',
    creditsTitle: 'Συντελεστές',
    adamsMenu: 'Πίνακας ελέγχου A.D.A.M.',
    adamsHelp: 'Βοήθεια A.D.A.M.',
    adamsSettings: 'Ρυθμίσεις A.D.A.M.',
    profiles: 'Διαμορφωμένα προφίλ',
    tokenProfile: 'Προφίλ πιονιού',
    success: 'Επιτυχία',
    langSet: 'Η γλώσσα ορίστηκε',
    langInvalid: 'Μη έγκυρη γλώσσα',
    profileCreated: 'Το προφίλ δημιουργήθηκε',
    profileUpdated: 'Το προφίλ ενημερώθηκε',
    profileDeleted: 'Το προφίλ διαγράφηκε',
    profileRenamed: 'Το προφίλ μετονομάστηκε',
    draftSubmitted: 'Το πρόχειρο υποβλήθηκε',
    draftApproved: 'Το πρόχειρο εγκρίθηκε',
    draftRejected: 'Το πρόχειρο απορρίφθηκε',
    pendingDrafts: 'Εκκρεμή πρόχειρα προφίλ',
    profileCreationMode: 'Λειτουργία δημιουργίας προφίλ',
    draftNotification: 'Εκκρεμεί πρόχειρο προφίλ',
    welcome: 'Καλώς ήρθατε στο A.D.A.M.',
  },
  errors: {
    noTokenSelected:
      'Δεν επιλέχθηκε πιόνι. Επιλέξτε πρώτα ένα πιόνι και μετά κάντε κλικ σε ένα κουμπί κατεύθυνσης.',
    noTokenSelectedStill: 'Ακόμα δεν έχει επιλεγεί πιόνι.',
    noTokenSelectedPersistent: 'Θαυμάζω την επιμονή σας. Επιλέξτε πρώτα ένα πιόνι.',
    tokenNotFound: 'Το επιλεγμένο πιόνι δεν βρέθηκε.',
    missingDirection:
      'Δώστε μια κατεύθυνση. Παράδειγμα: <code>!adam --move n</code><br><em>Κατευθύνσεις: n, ne, e, se, s, sw, w, nw</em>',
    invalidDirection:
      'Άγνωστη κατεύθυνση: <strong>{value}</strong><br><br>Έγκυρες: n, ne, e, se, s, sw, w, nw (ή πλήρη ονόματα όπως north, northeast)',
    missingState: 'Δώστε μια κατάσταση.<br>Έγκυρες: {states}',
    invalidState: 'Άγνωστη κατάσταση: <strong>{value}</strong><br><br>Έγκυρες: {states}',
    missingAction:
      'Δώστε μια ενέργεια. Παραδείγματα: help, spellcast, rage, dash, sneak, idle, combat',
    invalidAction: 'Άγνωστη ενέργεια: <strong>{value}</strong><br><br>Γνωστές ενέργειες: {actions}',
    accessDeniedConfig: 'Μόνο ο Αφηγητής μπορεί να αλλάξει τις ρυθμίσεις.',
    accessDeniedProfileAssign: 'Μόνο ο Αφηγητής μπορεί να αναθέσει προφίλ.',
    accessDeniedProfileRemove: 'Μόνο ο Αφηγητής μπορεί να αφαιρέσει προφίλ.',
    accessDeniedMacro: 'Μόνο ο Αφηγητής μπορεί να εγκαταστήσει τη μακροεντολή.',
    accessDeniedReset: 'Μόνο ο Αφηγητής μπορεί να επαναφέρει τις ρυθμίσεις.',
    unknownCommand:
      'Άγνωστη εντολή. Δοκιμάστε <code>!adam --help</code> για μια λίστα με τις διαθέσιμες εντολές.',
    moveFailed: 'Η μετακίνηση απέτυχε.',
    gridSizeInvalid:
      'Το μέγεθος του πλέγματος πρέπει να είναι ακέραιος αριθμός μεταξύ 10 και 1000 (pixel).',
    moveDistanceInvalid:
      'Η απόσταση μετακίνησης πρέπει να είναι ακέραιος αριθμός μεταξύ 1 και 20 (τετράγωνα).',
    autoFaceInvalid: 'Η τιμή του αυτόματου προσανατολισμού πρέπει να είναι: on ή off.',
    humourInvalid: 'Η τιμή του χιούμορ πρέπει να είναι: on ή off.',
    langInvalid: 'Μη έγκυρη γλώσσα. Υποστηρίζονται: {locales}',
    profileUsage:
      'Χρήση: <code>!adam --profile &lt;list|show|create|edit-side|rename|delete|assign|remove&gt;</code>',
    profileAssignUsage: 'Χρήση: <code>!adam --profile assign &lt;profileId&gt;</code>',
    profileUnknown:
      'Το προφίλ <strong>{id}</strong> δεν υπάρχει. Χρησιμοποιήστε <code>!adam --profile list</code> για να δείτε τα διαθέσιμα προφίλ.',
    profileUnknownSub:
      'Άγνωστη υποεντολή προφίλ: <strong>{sub}</strong><br><br>Έγκυρες: list, show, create, edit-side, rename, delete, assign, remove, draft, draft-side, review, approve, reject',
    profileIdInvalid:
      'Μη έγκυρο αναγνωριστικό προφίλ: <strong>{id}</strong>. Χρησιμοποιήστε μόνο γράμματα, αριθμούς, παύλες και κάτω παύλες (έως 50 χαρακτήρες).',
    profileAlreadyExists:
      'Το προφίλ <strong>{id}</strong> υπάρχει ήδη. Χρησιμοποιήστε <code>!adam --profile edit-side</code> για να το τροποποιήσετε ή διαγράψτε το πρώτα.',
    profileNotFound: 'Το προφίλ <strong>{id}</strong> δεν βρέθηκε.',
    profileCreateUsage:
      'Χρήση: <code>!adam --profile create &lt;profileId&gt; &lt;displayName&gt;</code>',
    profileEditSideUsage:
      'Χρήση: <code>!adam --profile edit-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
    profileRenameUsage:
      'Χρήση: <code>!adam --profile rename &lt;profileId&gt; &lt;displayName&gt;</code>',
    profileDeleteUsage: 'Χρήση: <code>!adam --profile delete &lt;profileId&gt;</code>',
    profileDraftUsage:
      'Χρήση: <code>!adam --profile draft &lt;profileId&gt; &lt;displayName&gt;</code>',
    profileDraftSideUsage:
      'Χρήση: <code>!adam --profile draft-side &lt;profileId&gt; &lt;state&gt; &lt;north|south&gt; &lt;number&gt;</code>',
    profileDraftNotFound:
      'Δεν βρέθηκε εκκρεμές πρόχειρο για το <strong>{id}</strong>. Υποβάλετε ένα με <code>!adam --profile draft</code>.',
    profileGmOnly: 'Μόνο ο Αφηγητής μπορεί να δημιουργήσει προφίλ.',
    profileEditGmOnly: 'Μόνο ο Αφηγητής μπορεί να τροποποιήσει αυτό το προφίλ.',
    profileDeleteGmOnly: 'Μόνο ο Αφηγητής μπορεί να διαγράψει αυτό το προφίλ.',
    profileGlobalReadOnly:
      'Το προφίλ <strong>{id}</strong> είναι καθολικό προφίλ και μπορεί να τροποποιηθεί μόνο από τον Αφηγητή.',
    profileNotOwned:
      'Το προφίλ <strong>{id}</strong> δεν σας ανήκει και δεν μπορείτε να το τροποποιήσετε.',
    profileModeRequiresDraft:
      'Σε αυτό το παιχνίδι η δημιουργία προφίλ απαιτεί έγκριση του Αφηγητή. Χρησιμοποιήστε <code>!adam --profile draft &lt;id&gt; &lt;name&gt;</code> για να υποβάλετε ένα πρόχειρο.',
    profileAssignNoControl: 'Μπορείτε να αναθέσετε προσωπικά προφίλ μόνο σε πιόνια που ελέγχετε.',
    profileAssignNotOwned:
      'Μπορείτε να αναθέσετε τα δικά σας προφίλ μόνο σε πιόνια που ελέγχετε. Το προφίλ <strong>{id}</strong> ανήκει σε άλλον παίκτη.',
    profileCreationModeInvalid:
      'Μη έγκυρη λειτουργία δημιουργίας προφίλ. Έγκυρες: gm-only, gm-approved, all-users.',
    profileReviewGmOnly: 'Μόνο ο Αφηγητής μπορεί να ελέγξει τα εκκρεμή πρόχειρα.',
    profileApproveGmOnly: 'Μόνο ο Αφηγητής μπορεί να εγκρίνει πρόχειρα προφίλ.',
    profileRejectGmOnly: 'Μόνο ο Αφηγητής μπορεί να απορρίψει πρόχειρα προφίλ.',
    invalidAnimSet: 'Το σετ κινήσεων πρέπει να είναι: north ή south.',
    invalidSideNumber: 'Ο αριθμός πλευράς πρέπει να είναι θετικός ακέραιος (1 ή μεγαλύτερος).',
    noDrafts: 'Δεν υπάρχουν εκκρεμή πρόχειρα προφίλ.',
    profileDraftConflict:
      'Υπάρχει ήδη εκκρεμές πρόχειρο για το <strong>{id}</strong> και ανήκει σε άλλον παίκτη.',
    profileDraftNotGmApproved:
      'Η υποβολή πρόχειρων είναι διαθέσιμη μόνο όταν η λειτουργία δημιουργίας προφίλ είναι <code>gm-approved</code>.',
    profileApproveConflict:
      'Υπάρχει ήδη ενεργό προφίλ με το όνομα <strong>{id}</strong>. Διαγράψτε το πρώτα πριν εγκρίνετε αυτό το πρόχειρο.',
    macroExists: 'Υπάρχει ήδη μακροεντολή με το όνομα «<strong>{name}</strong>».',
    showReadyMessageInvalid: 'Η τιμή του μηνύματος ετοιμότητας πρέπει να είναι: on ή off.',
    simonUnknown:
      'Ο Simon δεν ξέρει να κάνει: <em>{command}</em><br><br>Δοκιμάστε: <code>!simon says move n</code>',
  },
  confirm: {
    facing: 'Το <strong>{token}</strong> κοιτάζει τώρα προς <strong>{direction}</strong>.',
    stateSet: 'Η κατάσταση του <strong>{token}</strong> ορίστηκε σε <strong>{state}</strong>.',
    actionSet:
      '<strong>{token}</strong> ενέργεια: <strong>{action}</strong> → κατάσταση: <strong>{state}</strong>.',
    profileAssigned: 'Το προφίλ <strong>{id}</strong> ανατέθηκε στο <strong>{token}</strong>.',
    profileRemoved: 'Το προφίλ αφαιρέθηκε από το <strong>{token}</strong>.',
    profileCreated: 'Το προφίλ <strong>{id}</strong> δημιουργήθηκε.',
    profileSideSet: 'Προφίλ <strong>{id}</strong>: {state}/{animSet} → πλευρά {number}.',
    profileRenamed: 'Το προφίλ <strong>{id}</strong> μετονομάστηκε σε <strong>{name}</strong>.',
    profileDeleted: 'Το προφίλ <strong>{id}</strong> διαγράφηκε.',
    profileDraftSubmitted:
      'Το πρόχειρο για το προφίλ <strong>{id}</strong> υποβλήθηκε για έγκριση από τον Αφηγητή.',
    profileDraftApproved:
      'Το πρόχειρο προφίλ <strong>{id}</strong> εγκρίθηκε και προστέθηκε στα ενεργά προφίλ.',
    profileDraftRejected: 'Το πρόχειρο προφίλ <strong>{id}</strong> απορρίφθηκε.',
    macroInstalled:
      'Η καθολική μακροεντολή «<strong>{name}</strong>» δημιουργήθηκε και είναι ορατή σε όλους τους παίκτες.',
    configUpdated: 'Οι ρυθμίσεις ενημερώθηκαν.',
    settingsReset: '<strong>Οι ρυθμίσεις επανήλθαν στις εργοστασιακές προεπιλογές.</strong>',
    langSet: 'Η γλώσσα ορίστηκε σε {locale}.',
  },
  settings: {
    gridSize: 'Μέγεθος πλέγματος',
    gridSizeDesc: '{size}px ανά τετράγωνο',
    moveDistance: 'Απόσταση μετακίνησης',
    moveDistanceDesc: '{squares} τετράγωνο/α — {pixels}px ανά μετακίνηση',
    autoFace: 'Αυτόματος προσανατολισμός κατά τη μετακίνηση',
    humour: 'Χιούμορ (κρυφές εκπλήξεις)',
    language: 'Γλώσσα',
    profileCreationMode: 'Λειτουργία δημιουργίας προφίλ',
    on: 'Ενεργό',
    off: 'Ανενεργό',
    showReadyMessage: {
      label: 'Εμφάνιση μηνύματος ετοιμότητας κατά τη φόρτωση',
      desc: 'Ψιθυρίζει στον Αφηγητή μια σύντομη κάρτα με τα κουμπιά Μενού, Βοήθεια και Ρυθμίσεις κάθε φορά που ξεκινά το sandbox του API.',
    },
    moreInHelp: 'Το έγγραφο Βοήθειας παραθέτει κάθε εντολή και ρύθμιση.',
  },
  profiles: {
    none: 'Δεν έχουν διαμορφωθεί προφίλ κινούμενων πιονιών.',
    noProfile: 'Στο επιλεγμένο πιόνι δεν έχει ανατεθεί προφίλ.',
    id: 'Αναγνωριστικό προφίλ',
    displayName: 'Εμφανιζόμενο όνομα',
    mappedStates: 'Αντιστοιχισμένες καταστάσεις',
    noneValue: '(καμία)',
    personal: 'προσωπικό',
    owner: 'Κάτοχος',
    submittedBy: 'υποβλήθηκε από',
    approveHint:
      'Χρησιμοποιήστε !adam --profile approve &lt;id&gt; για έγκριση ή reject &lt;id&gt; για απόρριψη.',
  },
  menu: {
    title: 'Πίνακας ελέγχου A.D.A.M.',
    movement: 'Κίνηση',
    facing: 'Προσανατολισμός',
    state: 'Κατάσταση',
    stateLabel: 'Κατάσταση',
    facingLabel: 'Προσανατολισμός',
    profileLabel: 'Προφίλ',
    noProfile: 'Χωρίς προφίλ',
    help: 'Βοήθεια',
    config: 'Ρυθμίσεις',
    states: {
      idle: 'Αδράνεια',
      combat: 'Μάχη',
      walk: 'Βάδισμα',
      dash: 'Τρέξιμο',
      sneak: 'Αθόρυβη κίνηση',
      rage: 'Οργή',
      spellcasting: 'Μαγεία',
      help: 'Βοήθεια',
    },
  },
  info: {
    subtitle: 'Animated Direction And Movement',
    versionLabel: 'Έκδοση',
    updatedLabel: 'Ενημερώθηκε',
    creditsBody:
      'A.D.A.M.<br>Animated Direction And Movement<br><br>Τον κινεί ο SIMON.<br>Σίγουρα δεν τον λένε Simon.',
    ready: 'ΤΟ MOD ΕΙΝΑΙ ΕΤΟΙΜΟ',
  },
  buttons: {
    menu: 'Μενού',
    help: 'Βοήθεια',
    settings: 'Ρυθμίσεις',
    hideReady: 'Απόκρυψη κατά τη φόρτωση',
    installMacro: 'Εγκατάσταση μακροεντολής',
    helpHandout: 'Άνοιγμα εγγράφου Βοήθειας',
  },
  ready: {
    body: 'Το <strong>A.D.A.M. {version}</strong> είναι έτοιμο.',
    hint: 'Για να βλέπετε μια σύντομη κάρτα ετοιμότητας κάθε φορά που ξεκινά το sandbox του API, ενεργοποιήστε το «{setting}» στις Ρυθμίσεις.',
  },
  welcome: {
    body: 'Το <strong>A.D.A.M. {version}</strong> είναι έτοιμο. Επιλέξτε ένα πιόνι και ανοίξτε το μενού για να το μετακινήσετε, να το στρέψετε και να το ζωντανέψετε, ή εγκαταστήστε τη μακροεντολή ADAM-Menu για τους παίκτες σας.',
  },
  handout: {
    intro:
      'Το A.D.A.M. μετακινεί, στρέφει και ζωντανεύει πιόνια με εντολές στη συνομιλία, με το μενού του πίνακα ελέγχου ή με κουμπιά στις δικές σας καταχωρίσεις ημερολογίου.',
    commands: {
      heading: 'Εντολές',
      note: 'Πληκτρολογήστε τις εντολές ακριβώς όπως φαίνονται: οι λέξεις τους μένουν στα Αγγλικά σε κάθε γλώσσα.',
      colCommand: 'Εντολή',
      colDescription: 'Τι κάνει',
    },
    settings: {
      heading: 'Ρυθμίσεις',
      body: 'Μόνο ο Αφηγητής μπορεί να αλλάξει τις ρυθμίσεις. Οι περισσότερες ορίζονται επίσης στις επιλογές One-Click του Mod.',
      colSetting: 'Ρύθμιση',
      colCommand: 'Εντολή',
      colDefault: 'Προεπιλογή',
    },
    languages: {
      heading: 'Γλώσσες',
      body: 'Επιλέξτε τη γλώσσα με !adam --config language <code>.',
      switch: 'Κάντε κλικ σε έναν κωδικό για να περάσετε σε αυτή τη γλώσσα.',
      colCode: 'Κωδικός',
      colName: 'Γλώσσα',
      colNative: 'Τοπική ονομασία',
    },
  },
  names: {
    token: 'Πιόνι',
    unknownToken: 'Άγνωστο πιόνι',
  },
  reference: {
    movement: {
      title: 'Κίνηση',
      note: 'Κατευθύνσεις: {directions} (ή πλήρη ονόματα: north, northeast κ.λπ.)',
      move: 'Μετακινεί το επιλεγμένο πιόνι κατά ένα βήμα.',
    },
    facing: {
      title: 'Προσανατολισμός',
      face: 'Στρέφει το πιόνι χωρίς να το μετακινήσει.',
    },
    state: {
      title: 'Κατάσταση',
      note: 'Καταστάσεις: {states}',
      state: 'Ορίζει την κατάσταση κίνησης ή ενέργειας του πιονιού.',
      action: 'Άλλο όνομα για το <code>--state</code>. Δέχεται επίσης spellcast και mage-hand.',
    },
    menu: {
      title: 'Μενού',
      menu: 'Ανοίγει τον πίνακα ελέγχου του A.D.A.M. για το επιλεγμένο πιόνι.',
    },
    config: {
      title: 'Ρυθμίσεις (Αφηγητής)',
      show: 'Εμφανίζει τις τρέχουσες ρυθμίσεις.',
      gridSize: 'Pixel ανά τετράγωνο του πλέγματος (προεπιλογή: 70).',
      moveDistance: 'Τετράγωνα ανά μετακίνηση (προεπιλογή: 1).',
      autoFace: 'Στρέφει το πιόνι όταν κινείται (προεπιλογή: on).',
      humour: 'Αστείες απαντήσεις, κρυφές εκπλήξεις (προεπιλογή: on).',
      language: 'Γλώσσα των μηνυμάτων (για παράδειγμα fr, de, ja).',
      profileCreationMode:
        'Ποιος μπορεί να δημιουργεί προφίλ: gm-only (προεπιλογή), gm-approved ή all-users.',
      reset: 'Επαναφέρει όλες τις ρυθμίσεις στις προεπιλογές.',
    },
    profiles: {
      title: 'Προφίλ κινούμενων πιονιών',
      note: 'Ένα προφίλ συνδέει την κατάσταση και τον προσανατολισμό ενός πιονιού με τις πλευρές ενός πιονιού από πίνακα ζαριών.',
      list: 'Εμφανίζει όλα τα προφίλ.',
      show: 'Εμφανίζει το προφίλ του επιλεγμένου πιονιού.',
      create: 'Δημιουργεί ένα νέο, κενό προφίλ.',
      editSide: 'Επιλέγει την πλευρά που φαίνεται για μια κατάσταση και έναν προσανατολισμό.',
      rename: 'Μετονομάζει ένα προφίλ.',
      delete: 'Διαγράφει ένα προφίλ.',
      assign: 'Αναθέτει ένα προφίλ στο επιλεγμένο πιόνι.',
      remove: 'Αφαιρεί το προφίλ από το επιλεγμένο πιόνι.',
    },
    drafts: {
      title: 'Πρόχειρα για έγκριση από τον Αφηγητή',
      draft: 'Στέλνει ένα πρόχειρο προφίλ στον Αφηγητή για έλεγχο.',
      draftSide:
        'Επιλέγει σε ένα πρόχειρο την πλευρά που φαίνεται για μια κατάσταση και έναν προσανατολισμό.',
      review: 'Εμφανίζει τα πρόχειρα που περιμένουν έλεγχο (μόνο ο Αφηγητής).',
      approve: 'Εγκρίνει ένα πρόχειρο (μόνο ο Αφηγητής).',
      reject: 'Απορρίπτει ένα πρόχειρο (μόνο ο Αφηγητής).',
    },
    info: {
      title: 'Πληροφορίες',
      version: 'Εμφανίζει την έκδοση.',
      credits: 'Εμφανίζει τους συντελεστές.',
      help: 'Εμφανίζει αυτή τη βοήθεια.',
      installMacro: 'Εγκαθιστά τη μακροεντολή ADAM-Menu (μόνο ο Αφηγητής).',
    },
    simon: {
      title: 'Αστείο ψευδώνυμο',
      move: 'Το ίδιο με το <code>{command} --move</code>.',
      state: 'Το ίδιο με το <code>{command} --state</code>.',
      face: 'Το ίδιο με το <code>{command} --face</code>.',
      action: 'Το ίδιο με το <code>{command} --action</code>.',
    },
    journal: {
      title: 'Πίνακες ελέγχου στο ημερολόγιο',
      note: 'Βάλτε κουμπιά στις δικές σας καταχωρίσεις ημερολογίου για να φτιάξετε πίνακες ελέγχου. Για παράδειγμα:',
      moveN: 'Κίνηση βόρεια.',
      moveNw: 'Κίνηση βορειοδυτικά.',
      menu: 'Ανοίγει τον πίνακα ελέγχου.',
    },
  },
};

export default TRANSLATION;
