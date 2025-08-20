'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('attachments', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true
      },
      originalName: {
        type: Sequelize.STRING,
        allowNull: false
      },
      fileName: {
        type: Sequelize.STRING,
        allowNull: false
      },
      mimeType: {
        type: Sequelize.STRING,
        allowNull: false
      },
      size: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      googleDriveId: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true
      },
      googleDriveLink: {
        type: Sequelize.STRING,
        allowNull: false
      },
      googleDriveDownloadLink: {
        type: Sequelize.STRING,
        allowNull: true
      },
      postId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'feedback_posts',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      created_at: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updated_at: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });

    // Add indexes
    await queryInterface.addIndex('attachments', ['postId']);
    await queryInterface.addIndex('attachments', ['googleDriveId']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('attachments');
  }
};
