"use strict";

var express = require('express');

var bodyParser = require('body-parser');

var path = require('path');

var cors = require('cors');

var db = require('./config/db');

var cron = require('node-cron');

var app = express();
var PORT = 3000;

var nodemailer = require('nodemailer');

var moment = require('moment');

var axios = require('axios');

var API_KEY = 'AIzaSyBhdilHwllhr-lkWnn5-nzqnyUUpT_woGg';
app.use(bodyParser.json());
app.use(cors());
app.use(bodyParser.urlencoded({
  extended: true
}));
app.use('/uploads', express["static"](path.join(__dirname, 'uploads')));
app.use(express.json({
  limit: '10mb'
})); // Increase limit for JSON bodies

app.use(express.urlencoded({
  limit: '10mb',
  extended: true
})); //

var authRoutes = require('./routes/auth');

var clubActivitiesRoutes = require('./routes/clubActivities');

var guestLecturesRoutes = require('./routes/guestlecture');

var hallBookingsRoutes = require('./routes/hallbooking');

var notificationsRoutes = require('./routes/notifications');

var emailRoutes = require('./routes/emailsender');

var tablesRoutes = require('./routes/tables');

var graphRoutes = require('./routes/graph');

var formRoutes = require('./routes/forms');

var attendanceRoutes = require('./routes/attendance');

var excelUploadRoutes = require('./routes/excel');

var gform = require('./routes/gform');

var chat = require('./routes/chat');

var dbimport = require('./routes/dbimport');

var dashboardRoutes = require('./routes/dashboard');

var reportRoutes = require('./routes/datareport');

var nondeptRoutes = require("./routes/tablesfornondept");

var expenseRoutes = require('./routes/expense');

var infraRoutes = require('./routes/infra');

var studentformRoutes = require('./routes/studentform');

var studentachievementRoutes = require('./routes/studentachievement');

var facultyRouter = require('./routes/facultyform');

var facuRoutes = require('./routes/facultyachievement');

var facultystdAnalysisRoutes = require('./routes/facultystdAnalysis');

app.use('/auth', authRoutes);
app.use('/mail', emailRoutes);
app.use('/tables', tablesRoutes);
app.use('/graphs', graphRoutes);
app.use('/forms', formRoutes);
app.use('/attendance', attendanceRoutes);
app.use('/hall', hallBookingsRoutes);
app.use('/excel', excelUploadRoutes);
app.use('/gform', gform);
app.use('/chat', chat);
app.use('/db', dbimport);
app.use('/dashboard', dashboardRoutes);
app.use("/tablesfornondept", nondeptRoutes);
app.use('/report', reportRoutes);
app.use('/api/summary', require('./routes/summary'));
app.use('/api', expenseRoutes);
app.use('/infra', infraRoutes);
app.use('/facultyData', require('./routes/facultyData'));
app.use('/studentData', require('./routes/studentData'));
app.use('/studentform', studentformRoutes);
app.use('/studentAchievements', studentachievementRoutes);
app.use('/facultyform', facultyRouter);
app.use('/achievements', facuRoutes);
app.use('/facultystdAnalysis', facultystdAnalysisRoutes);
app.post('/translate', function _callee(req, res) {
  var _req$body, text, targetLanguage, response;

  return regeneratorRuntime.async(function _callee$(_context) {
    while (1) {
      switch (_context.prev = _context.next) {
        case 0:
          _req$body = req.body, text = _req$body.text, targetLanguage = _req$body.targetLanguage;

          if (!(!text || !targetLanguage)) {
            _context.next = 3;
            break;
          }

          return _context.abrupt("return", res.status(400).json({
            error: 'Text and target language are required'
          }));

        case 3:
          _context.prev = 3;
          _context.next = 6;
          return regeneratorRuntime.awrap(axios.post("https://translation.googleapis.com/language/translate/v2", {}, {
            params: {
              q: text,
              target: targetLanguage,
              key: API_KEY
            }
          }));

        case 6:
          response = _context.sent;
          res.json(response.data);
          _context.next = 14;
          break;

        case 10:
          _context.prev = 10;
          _context.t0 = _context["catch"](3);
          console.error(_context.t0);
          res.status(500).json({
            error: 'Error translating text'
          });

        case 14:
        case "end":
          return _context.stop();
      }
    }
  }, null, null, [[3, 10]]);
});
app.get("/api/records", function (req, res) {
  var query = "SELECT * FROM student_achievements WHERE validate = false";
  db.query(query, function (err, results) {
    if (err) return res.status(500).send(err);
    res.json(results);
  });
}); // Approve record

app.put("/api/records/:id/approve", function (req, res) {
  var id = req.params.id;
  var query = "UPDATE student_achievements SET validate = true WHERE id = ?";
  db.query(query, [id], function (err, results) {
    if (err) return res.status(500).send(err);
    res.send("Record approved");
  });
}); // Decline record

app["delete"]("/api/records/:id", function (req, res) {
  var id = req.params.id;
  var query = "DELETE FROM student_achievements WHERE id = ?";
  db.query(query, [id], function (err, results) {
    if (err) return res.status(500).send(err);
    res.send("Record declined");
  });
});
cron.schedule('0 0 * * *', function () {
  console.log('Cron job triggered every minute.');
  var resetQuery = "\n    UPDATE membercount\n    SET \n      todayabsentcount_year_I = 0,\n      todayabsentcount_year_II = 0,\n      todayabsentcount_year_III = 0,\n      todayabsentcount_year_IV = 0,\n      todayabsentcount_staff = 0,\n      hostellercount_year_I=0,\n      hostellercount_year_II=0,\n      hostellercount_year_III=0,\n      hostellercount_year_IV=0;\n  ";
  db.query(resetQuery, function (error, results, fields) {
    if (error) {
      console.error('Error resetting counts:', error.message);
    } else {
      console.log('Counts reset successfully.');
    }
  });
}, {
  scheduled: true,
  timezone: 'Asia/Kolkata'
});
var transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: {
    user: 'rohitvijayandrive@gmail.com',
    pass: 'kfzxznsmouxvszel'
  }
});

var sendMail = function sendMail(email, formTitle, deadline) {
  var formattedDeadline = moment(deadline).format('HH:mm:ss DD/MM/YYYY');
  var mailOptions = {
    from: 'your-email@gmail.com',
    to: email,
    subject: "Reminder: ".concat(formTitle, " Form Submission"),
    text: "Dear HOD,\n\nWe noticed that you haven't yet submitted the form titled \"".concat(formTitle, "\". Please be reminded that the deadline for submission is on ").concat(formattedDeadline, ".\n\nWe kindly request you to complete and submit the form at your earliest convenience.\n\nThank you for your attention to this matter.\n\nBest regards,\nThe Coordination Team")
  };
  transporter.sendMail(mailOptions, function (error, info) {
    if (error) {
      console.log('Error sending email to:', email, error);
    } else {
      console.log('Email sent to:', email, info.response);
    }
  });
}; // Function to process form locks and send emails


var processFormLocks = function processFormLocks() {
  db.query('SELECT * FROM form_locks WHERE not_submitted_emails IS NOT NULL', function (err, results) {
    if (err) {
      console.error('Error fetching data from form_locks:', err);
      return;
    }

    results.forEach(function (row) {
      var emails = row.not_submitted_emails.split(','); // Convert the comma-separated emails into an array

      var formTitle = row.form_title;
      var deadline = row.deadline;
      console.log(emails);
      emails.forEach(function (email) {
        sendMail(email.trim(), formTitle, deadline); // Send mail to each email
      });
    });
  });
};

cron.schedule('0 */4 * * *', function () {
  console.log('Running cron job to send emails to not_submitted_emails');
  processFormLocks();
});
app.listen(PORT, '0.0.0.0', function () {
  console.log("Server running on http://0.0.0.0:".concat(PORT));
}); // app.listen(PORT, () => {
//   console.log(`Server running on port ${PORT}`);
// });