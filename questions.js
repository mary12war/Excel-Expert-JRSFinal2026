/*
 * Question text and options ONLY.
 * The correct answers are NOT in this file. They live only in apps-script/Code.gs.
 *
 * Each question:
 *   id       – fixed ID used for grading (never change it once students have taken the test)
 *   type     – "mc" (multiple choice) or "short" (short answer)
 *   prompt   – question text (simple HTML allowed: <strong>, <em>, <code>, <br>)
 *   table    – optional sample data shown like an Excel sheet
 *   options  – for "mc": [{ id: "a", text: "..." }, ...]  (shown in a shuffled order)
 *   code     – true if the options are formulas (shown in a monospace font)
 */

// Sample Bicycle worksheet used by three questions.
function bicycleTable(fillWeekday, highlight) {
  var weekdays = ["1", "5", "5", "6", "3", "5", "1", "2"];
  var data = [
    ["1001", "Chain", "Drivetrain", "79", "2026-06-07"],
    ["1002", "Handlebar", "Control", "5", "2026-07-30"],
    ["1003", "Saddle", "Comfort", "82", "2025-10-02"],
    ["1004", "Handlebar", "Control", "17", "2025-04-18"],
    ["1005", "Rim", "Wheels", "19", "2024-08-06"],
    ["1006", "Brake Pad", "Brakes", "30", "2023-05-25"],
    ["1007", "Tire", "Wheels", "22", "2025-06-29"],
    ["1008", "Saddle", "Comfort", "17", "2023-07-10"]
  ];
  var rows = [[1, "PartID", "PartName", "Category", "Quantity", "ExpirationDate", "Stock", "Weekday", "Day of the Week"]];
  data.forEach(function (r, i) {
    rows.push([i + 2].concat(r, ["", fillWeekday ? weekdays[i] : "", ""]));
  });
  rows[1][highlight.col] = "?";
  return {
    title: "Bicycle worksheet",
    cols: ["A", "B", "C", "D", "E", "F", "G", "H"],
    headerRows: [1],
    highlight: [highlight.ref],
    rows: rows
  };
}

window.TEST_QUESTIONS = [
  /* ---------------- Part A: theory ---------------- */
  {
    id: "A01", type: "mc",
    prompt: "A customer gets free shipping if the order is <strong>over $100 OR</strong> the customer is a <strong>Premium</strong> member (or both). Inside an IF formula, which function should you use to test the two conditions?",
    options: [
      { id: "a", text: "AND" },
      { id: "b", text: "OR" },
      { id: "c", text: "NOT" },
      { id: "d", text: "XOR" }
    ]
  },
  {
    id: "A02", type: "mc",
    prompt: "Your manager asks <strong>how many</strong> orders came from the <strong>North</strong> region with an Amount of <strong>1,000 or more</strong>. Which function should you use?",
    options: [
      { id: "a", text: "COUNTIF" },
      { id: "b", text: "SUMIFS" },
      { id: "c", text: "COUNTA" },
      { id: "d", text: "COUNTIFS" }
    ]
  },
  {
    id: "A03", type: "short",
    prompt: "Which function returns the <strong>largest</strong> value in a range, counting only the cells that meet one or more criteria? <em>(Type the function name.)</em>"
  },
  {
    id: "A04", type: "mc",
    prompt: "Your price table is arranged <strong>horizontally</strong>: the product codes are across <strong>row 1</strong> and the prices are in <strong>row 3</strong>. Which function is designed to search the <strong>top row</strong> of a table and return a value from a <strong>row number</strong> you specify below it?",
    options: [
      { id: "a", text: "VLOOKUP" },
      { id: "b", text: "INDEX" },
      { id: "c", text: "HLOOKUP" },
      { id: "d", text: "XMATCH" }
    ]
  },
  {
    id: "A05", type: "short",
    prompt: "You don't need the value of an item. You need its <strong>position</strong> (for example, \"it is the 4th item\") in a list, so that you can use that number inside INDEX. Which function returns the position of an item in a range? <em>(Type the function name.)</em>"
  },
  {
    id: "A06", type: "mc",
    prompt: "A project starts on the date in A2 and takes <strong>15 working days</strong>. Which function returns the <strong>end date</strong>, skipping weekends and a list of holidays?",
    options: [
      { id: "a", text: "NETWORKDAYS" },
      { id: "b", text: "WORKDAY" },
      { id: "c", text: "WEEKDAY" },
      { id: "d", text: "EDATE" }
    ]
  },
  {
    id: "A07", type: "mc",
    prompt: "A cell on a dashboard must show the <strong>current date and time</strong> (for example, 12/2/2026 10:45 AM), and it must update every time the worksheet recalculates. Which function should you use?",
    options: [
      { id: "a", text: "TODAY" },
      { id: "b", text: "TIME" },
      { id: "c", text: "DATE" },
      { id: "d", text: "NOW" }
    ]
  },
  {
    id: "A08", type: "mc",
    prompt: "You want <strong>all the rows</strong> of a sales table where the Region is \"North\" to appear automatically in another place on the sheet (spilling down). The results should update when the data changes. Which function should you use?",
    options: [
      { id: "a", text: "XLOOKUP" },
      { id: "b", text: "SORTBY" },
      { id: "c", text: "UNIQUE" },
      { id: "d", text: "FILTER" }
    ]
  },
  {
    id: "A09", type: "mc",
    prompt: "With <strong>one formula</strong>, you need to fill a block of <strong>10 rows × 3 columns</strong> with random <strong>whole numbers between 1 and 50</strong> for practice data. Which function should you use?",
    options: [
      { id: "a", text: "RAND" },
      { id: "b", text: "RANDBETWEEN" },
      { id: "c", text: "RANDARRAY" },
      { id: "d", text: "SEQUENCE" }
    ]
  },
  {
    id: "A10", type: "mc",
    prompt: "You apply a conditional formatting rule to <strong>A2:F50</strong>. You want <strong>only the cells that contain values greater than 50</strong> to be highlighted. Which option should you use?",
    options: [
      { id: "a", text: "Highlight Cells Rules → Greater Than…" },
      { id: "b", text: "Highlight Cells Rules → Less Than…" },
      { id: "c", text: "Top/Bottom Rules → Top 10 Items…" },
      { id: "d", text: "Top/Bottom Rules → Top 10%…" }
    ]
  },
  {
    id: "A11", type: "short",
    prompt: "In the <strong>Conditional Formatting Rules Manager</strong>, which button helps you create a <strong>New Rule</strong> when you have more than one conditional formatting rule? <em>(Type the name of the button.)</em>"
  },
  {
    id: "A12", type: "mc",
    prompt: "You need to show only the rows where (Region is \"North\" <strong>AND</strong> Sales &gt; 5,000) <strong>OR</strong> Region is \"South\", and <strong>copy the results to another location</strong> on the sheet. You type the criteria in a criteria range on the worksheet. Which Excel feature should you use?",
    options: [
      { id: "a", text: "AutoFilter (the Filter buttons in the header row)" },
      { id: "b", text: "Advanced Filter" },
      { id: "c", text: "Conditional Formatting" },
      { id: "d", text: "Data Validation" }
    ]
  },

  /* ---------------- Part B: tasks ---------------- */
  {
    id: "B01", type: "mc", code: true,
    prompt: "On the \"Vendors\" worksheet, write a function in cells C12 through C15 to determine the ID, LastName, Department and Date of Birth for the Name in cell C11.<br><strong>Which formula should you enter in C12 to return the ID?</strong>",
    table: {
      title: "Vendors worksheet",
      cols: ["A", "B", "C", "D", "E"],
      headerRows: [1],
      boldCells: ["B11", "B12", "B13", "B14", "B15"],
      highlight: ["C12"],
      rows: [
        [1, "ID", "Last Name", "Name", "Department", "Date of Birth"],
        [2, "101", "Padilla", "Naiara", "Sales Rep.", "12/8/1968"],
        [3, "102", "Tórrez", "Miguel", "Sales Vice President", "2/19/1952"],
        [4, "103", "Terán", "Eulalia", "Sales Rep.", "8/30/1963"],
        [5, "104", "Rodarte", "Serafin", "Sales Rep.", "9/19/1958"],
        [6, "105", "Hermosilla", "Alberto", "Sales Coordinator", "3/4/1955"],
        [7, "106", "Casanova", "Juan", "Sales Rep.", "7/2/1963"],
        [8, "", "", "", "", ""],
        [9, "", "", "", "", ""],
        [10, "", "", "", "", ""],
        [11, "", "Name", "Eulalia", "", ""],
        [12, "", "ID", "?", "", ""],
        [13, "", "LastName", "", "", ""],
        [14, "", "Department", "", "", ""],
        [15, "", "Date of Birth", "", "", ""]
      ]
    },
    options: [
      { id: "a", text: "=VLOOKUP($C$11,$A$2:$E$7,1,FALSE)" },
      { id: "b", text: "=HLOOKUP($C$11,$A$1:$E$7,1,FALSE)" },
      { id: "c", text: "=XLOOKUP($C$11,$C$2:$C$7,$A$2:$A$7)" },
      { id: "d", text: "=XLOOKUP($A$2:$A$7,$C$2:$C$7,$C$11)" }
    ]
  },
  {
    id: "B02", type: "mc", code: true,
    prompt: "On the <strong>Treatments</strong> worksheet, in cell <strong>H3</strong>, enter a formula that returns <strong>the total of 'TOTAL PAID'</strong> for the items marked as <strong>'YES'</strong> in the <strong>DISCOUNT</strong> column.",
    table: {
      title: "Treatments worksheet",
      cols: ["A", "B", "C", "D", "E", "F", "G", "H"],
      headerRows: [1],
      boldCells: ["H2"],
      highlight: ["H3"],
      rows: [
        [1, "CLIENT", "TREATMENT CODE", "TREATMENT", "PRICE", "DISCOUNT", "TOTAL PAID", "", ""],
        [2, "B-18", "SV011601", "Cacahuate", "$168.00", "", "$152.88", "", "Total with Discount YES"],
        [3, "A-19", "SV012601", "Cacahuate", "$168.00", "", "$152.88", "", "?"],
        [4, "B-11", "SV008201", "Chocoterapia", "$184.00", "YES", "$184.00", "", ""],
        [5, "D-15", "SV010901", "Chocoterapia", "$184.00", "", "$178.48", "", ""],
        [6, "A-12", "SV020401", "Chocoterapia", "$184.00", "", "$178.48", "", ""],
        [7, "A-14", "SV002901", "Con Tequila", "$146.00", "", "$144.54", "", ""],
        [8, "D-13", "SV006801", "Envolvente De Aguacate Con Yogurt", "$201.00", "YES", "$201.00", "", ""],
        [9, "A-18", "SV010101", "Envolvente Desintoxicante", "$198.00", "", "$188.10", "", ""],
        [10, "D-20", "SV017401", "Envolvente Desintoxicante", "$198.00", "", "$178.20", "", ""],
        [11, "B-14", "SV006301", "Heavenly Body", "$192.00", "YES", "$192.00", "", ""],
        [12, "B-10", "SV004101", "Hieloterapia", "$195.00", "YES", "$195.00", "", ""]
      ]
    },
    options: [
      { id: "a", text: "=SUMIF(F2:F12,\"YES\",E2:E12)" },
      { id: "b", text: "=SUMIF(E2:E12,\"YES\",F2:F12)" },
      { id: "c", text: "=COUNTIF(E2:E12,\"YES\")" },
      { id: "d", text: "=SUMIF(E2:E12,F2:F12,\"YES\")" }
    ]
  },
  {
    id: "B03", type: "mc", code: true,
    prompt: "On the <strong>Bicycles</strong> worksheet, in cell <strong>G3</strong>, review the formula so that it displays the total quantity of parts with a due date <em>prior</em> to the current date. Do not include the current date.<br>The current formula in G3 is <code>=SUMIF(E4:E21,,C4:C21)</code>, and it returns 0. <strong>Which formula is correct?</strong>",
    table: {
      title: "Bicycles worksheet",
      formulaBar: { cell: "G3", formula: "=SUMIF(E4:E21,,C4:C21)" },
      cols: ["A", "B", "C", "D", "E", "F", "G"],
      headerRows: [3],
      boldCells: ["A1"],
      highlight: ["G3"],
      rows: [
        [1, "Adventures Bicycles MD", "", "", "", "", "", ""],
        [2, "", "", "", "", "", "", "Due Pieces"],
        [3, "Order No.", "Number of Pieces", "Qty.", "Order Date", "Due Date", "", "0"],
        [4, "15000", "HS-350", "4", "1/11/2024", "1/25/2024", "", ""],
        [5, "15001", "HR-B66", "4", "1/18/2024", "4/21/2024", "", ""],
        [6, "15002", "HS-351", "4", "2/11/2024", "4/20/2024", "", ""],
        [7, "15003", "HR-B67", "4", "3/12/2024", "5/28/2024", "", ""],
        [8, "15004", "HS-352", "4", "3/2/2024", "4/24/2024", "", ""],
        [9, "15005", "HR-B68", "4", "3/21/2024", "5/1/2024", "", ""],
        [10, "15006", "HS-353", "4", "3/15/2024", "6/23/2024", "", ""],
        [11, "15007", "HR-B69", "4", "3/9/2024", "3/28/2024", "", ""],
        [12, "15008", "HS-354", "40", "4/6/2024", "5/5/2024", "", ""],
        ["…", "…", "…", "…", "…", "…", "", ""],
        [21, "15017", "HR-B74", "4", "3/10/2024", "6/4/2024", "", ""]
      ]
    },
    options: [
      { id: "a", text: "=SUMIF(E4:E21,\"<TODAY()\",C4:C21)" },
      { id: "b", text: "=SUMIF(E4:E21,\"<=\"&TODAY(),C4:C21)" },
      { id: "c", text: "=SUMIF(C4:C21,\"<\"&TODAY(),E4:E21)" },
      { id: "d", text: "=SUMIF(E4:E21,\"<\"&TODAY(),C4:C21)" }
    ]
  },
  {
    id: "B04", type: "mc", code: true,
    prompt: "On the \"Inventory\" worksheet, in cell H3, enter a formula that returns the total quantity of \"In Stock\" products that are marked \"Yes\" in the \"Discontinued\" column and have a \"Unit Price\" greater than $15.",
    table: {
      title: "Inventory worksheet",
      cols: ["A", "B", "C", "D", "E", "F", "G", "H"],
      headerRows: [3],
      boldCells: ["A1", "A2", "H2"],
      highlight: ["H3"],
      rows: [
        [1, "Wide World Importers", "", "", "", "", "", "", ""],
        [2, "Current Inventory", "", "", "", "", "", "", "Discontinued Units In Stock"],
        [3, "ID", "Product Name", "Unit Price", "In Stock", "On Order", "Discontinued", "", "?"],
        [4, "P001", "Chai Tea", "$18.00", "39", "0", "", "", ""],
        [5, "P002", "Chang Tea", "$19.00", "17", "40", "", "", ""],
        [6, "P003", "Aniseed Syrup", "$10.00", "13", "70", "", "", ""],
        [7, "P004", "Cajun Seasoning", "$22.00", "53", "0", "Yes", "", ""],
        [8, "P005", "Gumbo Mix", "$21.35", "0", "0", "Yes", "", ""],
        [9, "P006", "Grandma's Boysenberry Spread", "$25.00", "120", "0", "", "", ""],
        [10, "P007", "Dried Fruit", "$30.00", "15", "0", "Yes", "", ""],
        [11, "P008", "Northwoods Cranberry Sauce", "$40.00", "6", "0", "Yes", "", ""],
        [12, "P009", "Beef Filet", "$97.00", "29", "0", "Yes", "", ""],
        [13, "P010", "Organic Honey", "$31.00", "31", "0", "", "", ""],
        [14, "P011", "Blue Cheese", "$21.00", "22", "30", "Yes", "", ""],
        [15, "P012", "Spanish Aged Cheese", "$38.00", "86", "0", "", "", ""],
        [16, "P013", "Japanese Kelp", "$6.00", "24", "0", "Yes", "", ""]
      ]
    },
    options: [
      { id: "a", text: "=SUMIFS(D4:D16,F4:F16,\"Yes\",C4:C16,\">15\")" },
      { id: "b", text: "=SUMIFS(C4:C16,F4:F16,\"Yes\",C4:C16,\">15\")" },
      { id: "c", text: "=SUMIF(F4:F16,\"Yes\",D4:D16)" },
      { id: "d", text: "=COUNTIFS(F4:F16,\"Yes\",C4:C16,\">15\")" }
    ]
  },
  {
    id: "B05", type: "mc", code: true,
    prompt: "On the Bicycle worksheet, in cell F2, classify the stock quantity: write \"Low Stock\" when the quantity is less than 20, \"Medium Stock\" when the quantity is between 20 and 49, and \"High Stock\" when the quantity is greater than or equal to 50.",
    table: bicycleTable(false, { col: 6, ref: "F2" }),
    options: [
      { id: "a", text: "=IFS(D2<20,\"Low Stock\",D2<=50,\"Medium Stock\",D2>50,\"High Stock\")" },
      { id: "b", text: "=IF(D2<20,\"Low Stock\",IF(D2<50,\"High Stock\",\"Medium Stock\"))" },
      { id: "c", text: "=IFS(D2<20,\"Low Stock\",D2<50,\"Medium Stock\",D2>=50,\"High Stock\")" },
      { id: "d", text: "=SWITCH(D2<20,\"Low Stock\",D2>=20,\"Medium Stock\",D2>=50,\"High Stock\")" }
    ]
  },
  {
    id: "B06", type: "short",
    prompt: "On the Bicycle worksheet, in cell G2, use a function to display the weekday number for each record in the \"ExpirationDate\" column.<br><strong>Type the function you would use.</strong>",
    table: bicycleTable(false, { col: 7, ref: "G2" })
  },
  {
    id: "B07", type: "mc", code: true,
    prompt: "On the Bicycle worksheet, in cell H2, use a function to display the name of the day of the week (Sunday, Monday, Tuesday, …) using the value in cell G2.<br><em>G2 contains <code>=WEEKDAY(E2)</code>, where 1 = Sunday and 7 = Saturday.</em>",
    table: bicycleTable(true, { col: 8, ref: "H2" }),
    options: [
      { id: "a", text: "=SWITCH(G2,\"Sunday\",1,\"Monday\",2,\"Tuesday\",3,\"Wednesday\",4,\"Thursday\",5,\"Friday\",6,\"Saturday\",7)" },
      { id: "b", text: "=SWITCH(G2,1,\"Sunday\",2,\"Monday\",3,\"Tuesday\",4,\"Wednesday\",5,\"Thursday\",6,\"Friday\",7,\"Saturday\")" },
      { id: "c", text: "=WEEKDAY(G2,\"dddd\")" },
      { id: "d", text: "=DAY(G2)" }
    ]
  },
  {
    id: "B08", type: "short",
    prompt: "On the Sales worksheet, in cell H2, calculate the average revenue for Helmet sales in the East region.<br><strong>Type the function you would use.</strong>",
    table: {
      title: "Sales worksheet",
      cols: ["A", "B", "C", "D", "E", "F", "G", "H"],
      headerRows: [1],
      highlight: ["H2"],
      rows: [
        [1, "Region", "SalesRep", "Product", "Units", "Revenue", "", "", "East Region Average Revenue"],
        [2, "North", "Lee", "Sunglasses", "203", "$11,165.00", "", "", "?"],
        [3, "East", "Smith", "Helmet", "133", "$12,768.00", "", "", ""],
        [4, "North", "Lee", "Helmet", "236", "$12,980.00", "", "", ""],
        [5, "West", "Brown", "Helmet", "242", "$27,830.00", "", "", ""],
        [6, "South", "Brown", "Shoes", "242", "$13,794.00", "", "", ""],
        [7, "South", "Lee", "Jersey", "69", "$6,348.00", "", "", ""],
        [8, "East", "Taylor", "Gloves", "131", "$9,432.00", "", "", ""],
        [9, "North", "Jones", "Sunglasses", "152", "$11,856.00", "", "", ""],
        [10, "East", "Taylor", "Helmet", "196", "$19,600.00", "", "", ""],
        [11, "West", "Brown", "Sunglasses", "183", "$10,065.00", "", "", ""],
        [12, "West", "Jones", "Jersey", "182", "$21,658.00", "", "", ""]
      ]
    }
  }
];
