"use strict";

var express = require('express');

var router = express.Router();

var db = require('../config/db'); // Import your database connection


var multer = require('multer'); // Import multer
// Configure multer for file uploads


var storage = multer.diskStorage({
  destination: function destination(req, file, cb) {
    cb(null, 'uploads/'); // Specify the directory where files will be stored
  },
  filename: function filename(req, file, cb) {
    cb(null, "".concat(Date.now(), "-").concat(file.originalname)); // Use timestamp to avoid filename collisions
  }
});
var upload = multer({
  storage: storage
}); //profile picture

router.put('/updateProfilePicture/:registrationNumber', upload.single('profilePicture'), function _callee(req, res) {
  var registrationNumber, profilePicturePath, query;
  return regeneratorRuntime.async(function _callee$(_context) {
    while (1) {
      switch (_context.prev = _context.next) {
        case 0:
          _context.prev = 0;
          registrationNumber = req.params.registrationNumber;
          profilePicturePath = req.file.path.replace(/\\/g, '/'); // Normalize the path

          if (!(!registrationNumber || !profilePicturePath)) {
            _context.next = 5;
            break;
          }

          return _context.abrupt("return", res.status(400).json({
            error: 'Registration number and profile picture are required.'
          }));

        case 5:
          // Save the relative path in the database
          query = 'UPDATE student_table SET profilePicture = ? WHERE registrationNumber = ?';
          db.query(query, [profilePicturePath, registrationNumber], function (err, results) {
            if (err) {
              console.error(err);
              return res.status(500).json({
                error: 'Failed to update profile data.'
              });
            }

            res.status(200).json({
              success: true,
              profilePicturePath: profilePicturePath
            }); // Return the new path
          });
          _context.next = 13;
          break;

        case 9:
          _context.prev = 9;
          _context.t0 = _context["catch"](0);
          console.error(_context.t0);
          res.status(500).json({
            error: 'Internal server error.'
          });

        case 13:
        case "end":
          return _context.stop();
      }
    }
  }, null, null, [[0, 9]]);
});
router.post('/updateProfileData', function _callee2(req, res) {
  var userData, registrationNumber, query;
  return regeneratorRuntime.async(function _callee2$(_context2) {
    while (1) {
      switch (_context2.prev = _context2.next) {
        case 0:
          _context2.prev = 0;
          userData = req.body; // Get the academic data from the request body
          // Extract registrationNumber from academicData, which should be unique (primary key)

          registrationNumber = userData.registrationNumber;

          if (registrationNumber) {
            _context2.next = 5;
            break;
          }

          return _context2.abrupt("return", res.status(400).json({
            error: 'Registration number is required.'
          }));

        case 5:
          // Query to insert or update the academic data directly
          query = "\n          INSERT INTO student_table\n          SET ?\n          ON DUPLICATE KEY UPDATE\n          ?;\n      "; // Execute query - using academicData as SET values for both insert and update

          db.query(query, [userData, userData], function (err, results) {
            if (err) {
              console.error(err);
              return res.status(500).json({
                error: 'Failed to update user data.'
              });
            }

            res.status(200).json({
              message: 'User data updated successfully.',
              results: results
            });
          });
          _context2.next = 13;
          break;

        case 9:
          _context2.prev = 9;
          _context2.t0 = _context2["catch"](0);
          console.error(_context2.t0);
          res.status(500).json({
            error: 'Internal server error.'
          });

        case 13:
        case "end":
          return _context2.stop();
      }
    }
  }, null, null, [[0, 9]]);
}); // Endpoint to fetch student profile data

router.get('/getProfileData/:registrationNumber', function _callee3(req, res) {
  var registrationNumber, query;
  return regeneratorRuntime.async(function _callee3$(_context3) {
    while (1) {
      switch (_context3.prev = _context3.next) {
        case 0:
          _context3.prev = 0;
          registrationNumber = req.params.registrationNumber; // Add more detailed logging

          console.log('Received Registration Number:', registrationNumber);

          if (registrationNumber) {
            _context3.next = 5;
            break;
          }

          return _context3.abrupt("return", res.status(400).json({
            error: 'Registration number is required.'
          }));

        case 5:
          // Modify your query to be more flexible
          query = 'SELECT * FROM student_table WHERE registrationNumber = ? OR registrationNumber LIKE ?'; // Use two parameters to handle potential formatting issues

          db.query(query, [registrationNumber, "%".concat(registrationNumber, "%")], function (err, results) {
            if (err) {
              console.error('Database Query Error:', err);
              return res.status(500).json({
                error: 'Failed to fetch profile data.'
              });
            }

            console.log('Database Query Results:', results);

            if (results.length > 0) {
              res.status(200).json(results[0]);
            } else {
              console.warn("No profile found for registration number: ".concat(registrationNumber));
              res.status(404).json({
                error: 'Profile not found.'
              });
            }
          });
          _context3.next = 13;
          break;

        case 9:
          _context3.prev = 9;
          _context3.t0 = _context3["catch"](0);
          console.error('Unexpected Error:', _context3.t0);
          res.status(500).json({
            error: 'Internal server error.'
          });

        case 13:
        case "end":
          return _context3.stop();
      }
    }
  }, null, null, [[0, 9]]);
});
module.exports = router;