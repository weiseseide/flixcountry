"use strict";
// Shared page state: chosen country, settings, results per Netflix ID.

/* global FC_COUNTRIES, fcFlag */
let country = "", hideMode = false, hasKey = false;
const results = new Map(); // nfId -> countries[]|null|"loading"
const ID_RE = /(?:\/watch\/|\/title\/|[?&]jbv=)(\d+)/;
