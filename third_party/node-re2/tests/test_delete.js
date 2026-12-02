"use strict";


var unit = require("heya-unit");
var RE2  = require("../../..").RE2;


// The WASM memory has a fixed size, so objects that are not freed fill it up
// and the next allocation aborts. Every loop below runs more iterations than
// fit into the memory when the object it checks is not freed.


// tests

unit.add(module, [

	function test_deleteFreesInstance(t) {
		"use strict";

		var created = 0;
		for (var i = 0; i < 20000; ++i) {
			var re = new RE2("^https?://example" + i + "\\.org/(?<name>[a-z]+)", "u");
			re.delete();
			++created;
		}
		eval(t.TEST("created === 20000"));
	},

	function test_deleteRejectedPattern(t) {
		"use strict";

		// A long pattern, so that an instance that is not freed takes enough memory.
		var prefix = "x".repeat(4000);

		var syntaxErrors = 0;
		for (var i = 0; i < 10000; ++i) {
			try {
				new RE2(prefix + i + "(a)\\1", "u");
			} catch (e) {
				if (e instanceof SyntaxError) {
					++syntaxErrors;
				}
			}
		}
		eval(t.TEST("syntaxErrors === 10000"));
	},

	function test_deleteGroupNames(t) {
		"use strict";

		// Many long names, so that the map and the vector of group names take
		// enough memory when they are not freed.
		var groups = "";
		for (var k = 0; k < 20; ++k) {
			groups += "(?<" + "n".repeat(500) + k + ">a)";
		}

		var created = 0;
		for (var i = 0; i < 3000; ++i) {
			var re = new RE2(groups + i, "u");
			re.delete();
			++created;
		}
		eval(t.TEST("created === 3000"));
	},

	function test_deleteDuplicateGroupName(t) {
		"use strict";

		var prefix = "x".repeat(100);

		var syntaxErrors = 0;
		for (var i = 0; i < 5000; ++i) {
			try {
				new RE2(prefix + i + "(?<a>x)(?<a>y)", "u");
			} catch (e) {
				if (e instanceof SyntaxError) {
					++syntaxErrors;
				}
			}
		}
		eval(t.TEST("syntaxErrors === 5000"));
	},

	function test_deleteMatchAllCopy(t) {
		"use strict";

		var re = new RE2("\\d", "gu");

		var matches = 0;
		for (var i = 0; i < 20000; ++i) {
			matches += Array.from("a1b2c3".matchAll(re)).length;
		}
		eval(t.TEST("matches === 60000"));
	},

	function test_deleteMatchAllCopyOnEarlyExit(t) {
		"use strict";

		var re = new RE2("\\d", "gu");

		var matches = 0;
		for (var i = 0; i < 20000; ++i) {
			var iterator = "a1b2c3".matchAll(re);
			if (!iterator.next().done) {
				++matches;
			}
			// What `break` in a `for...of` loop does.
			iterator.return();
		}
		eval(t.TEST("matches === 20000"));
	},

	function test_deleteTwice(t) {
		"use strict";

		var re = new RE2("a", "u");
		re.delete();
		re.delete();
		t.test(true);
	},

	function test_deleteThenUse(t) {
		"use strict";

		var re = new RE2("a", "u");
		re.delete();

		var threw = false;
		try {
			re.test("a");
		} catch (e) {
			threw = true;
		}
		t.test(threw);
	}
]);
