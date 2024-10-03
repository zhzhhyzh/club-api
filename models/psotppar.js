// OTP Parameter

module.exports = (sequelize, Sequelize) => {
  const psotppar = sequelize.define("psotppar", {
    psotptyp: {
      type: Sequelize.STRING(10),
      allowNull: false,
      // OTP Type ( General Code - OTPTYPE, EML - Email, SMS - SMS, WAP - Whatsapp )
    },
    psotpdsc: {
      type: Sequelize.STRING(255),
      allowNull: false,
      // OTP Description
    },
    psotplds: {
      type: Sequelize.STRING(255),
      // OTP Local Description
    },
    psotpmrq: {
      type: Sequelize.INTEGER(),
      defaultValue: 0,
      // OTP Max Request Limit
    },
    psotpint: {
      type: Sequelize.INTEGER(),
      allowNull: false,
      defaultValue: 2,
      // OTP Interval Multiplier
    },
    psotpsti: {
      type: Sequelize.INTEGER(),
      allowNull: false,
      defaultValue: 1,
      // OTP Starting Interval
    },
    psotpsts: {
      type: Sequelize.STRING(1),
      allowNull: false,
      defaultValue: "Y",
      // OTP Status ( General Code - YESORNO, Y - Yes, N - No)
    },
    psotpexp: {
      type: Sequelize.INTEGER(),
      allowNull: false,
      defaultValue: 5
      //OTP Expiry Duration (Minute)
    },
    crtuser: {
      type: Sequelize.STRING(255)
      // Creation User
    },
    mntuser: {
      type: Sequelize.STRING(255)
      // Last Maint User
    }
  }, { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ['psotptyp']
        }
      ]
    });

  return psotppar;
};