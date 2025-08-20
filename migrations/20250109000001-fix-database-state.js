'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    try {
      // Check if users table exists and has nonce column
      const tableDescription = await queryInterface.describeTable('users');
      
      if (!tableDescription.nonce) {
        await queryInterface.addColumn('users', 'nonce', {
          type: Sequelize.STRING,
          allowNull: false,
          defaultValue: () => Math.floor(Math.random() * 1000000).toString()
        });
      }

      // Check if feedback_posts table exists
      let feedbackTableExists = true;
      try {
        await queryInterface.describeTable('feedback_posts');
      } catch (error) {
        feedbackTableExists = false;
      }

      if (!feedbackTableExists) {
        // Create feedback_posts table
        await queryInterface.createTable('feedback_posts', {
          id: {
            type: Sequelize.UUID,
            defaultValue: Sequelize.UUIDV4,
            primaryKey: true
          },
          title: {
            type: Sequelize.STRING(100),
            allowNull: false
          },
          description: {
            type: Sequelize.STRING(5000),
            allowNull: false
          },
          status: {
            type: Sequelize.ENUM('under_review', 'planned', 'in_progress', 'complete', 'rejected'),
            defaultValue: 'under_review'
          },
          author_id: {
            type: Sequelize.UUID,
            allowNull: true,
            references: {
              model: 'users',
              key: 'id'
            },
            onUpdate: 'CASCADE',
            onDelete: 'SET NULL'
          },
          created_at: {
            allowNull: false,
            type: Sequelize.DATE,
            defaultValue: Sequelize.NOW
          },
          updated_at: {
            allowNull: false,
            type: Sequelize.DATE,
            defaultValue: Sequelize.NOW
          }
        });

        await queryInterface.addIndex('feedback_posts', ['author_id']);
        await queryInterface.addIndex('feedback_posts', ['status']);
        await queryInterface.addIndex('feedback_posts', ['created_at']);
      }

      // Create other tables if they don't exist
      let commentsTableExists = true;
      try {
        await queryInterface.describeTable('comments');
      } catch (error) {
        commentsTableExists = false;
      }

      if (!commentsTableExists) {
        await queryInterface.createTable('comments', {
          id: {
            type: Sequelize.UUID,
            defaultValue: Sequelize.UUIDV4,
            primaryKey: true
          },
          post_id: {
            type: Sequelize.UUID,
            allowNull: false,
            references: {
              model: 'feedback_posts',
              key: 'id'
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE'
          },
          author_id: {
            type: Sequelize.UUID,
            allowNull: false,
            references: {
              model: 'users',
              key: 'id'
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE'
          },
          content: {
            type: Sequelize.TEXT,
            allowNull: false
          },
          is_admin_response: {
            type: Sequelize.BOOLEAN,
            defaultValue: false
          },
          created_at: {
            allowNull: false,
            type: Sequelize.DATE,
            defaultValue: Sequelize.NOW
          },
          updated_at: {
            allowNull: false,
            type: Sequelize.DATE,
            defaultValue: Sequelize.NOW
          }
        });

        await queryInterface.addIndex('comments', ['post_id']);
        await queryInterface.addIndex('comments', ['author_id']);
      }

      // Create votes table
      let votesTableExists = true;
      try {
        await queryInterface.describeTable('votes');
      } catch (error) {
        votesTableExists = false;
      }

      if (!votesTableExists) {
        await queryInterface.createTable('votes', {
          id: {
            type: Sequelize.UUID,
            defaultValue: Sequelize.UUIDV4,
            primaryKey: true
          },
          user_id: {
            type: Sequelize.UUID,
            allowNull: false,
            references: {
              model: 'users',
              key: 'id'
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE'
          },
          post_id: {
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
            type: Sequelize.DATE,
            defaultValue: Sequelize.NOW
          }
        });

        await queryInterface.addIndex('votes', ['user_id', 'post_id'], { unique: true });
      }

      // Create user_sessions table
      let sessionsTableExists = true;
      try {
        await queryInterface.describeTable('user_sessions');
      } catch (error) {
        sessionsTableExists = false;
      }

      if (!sessionsTableExists) {
        await queryInterface.createTable('user_sessions', {
          id: {
            type: Sequelize.UUID,
            defaultValue: Sequelize.UUIDV4,
            primaryKey: true
          },
          user_id: {
            type: Sequelize.UUID,
            allowNull: false,
            references: {
              model: 'users',
              key: 'id'
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE'
          },
          token_hash: {
            type: Sequelize.STRING(64),
            allowNull: false
          },
          expires_at: {
            type: Sequelize.DATE,
            allowNull: false
          },
          is_active: {
            type: Sequelize.BOOLEAN,
            defaultValue: true
          },
          created_at: {
            allowNull: false,
            type: Sequelize.DATE,
            defaultValue: Sequelize.NOW
          }
        });
      }

      console.log('Database schema fixed successfully!');
      
    } catch (error) {
      console.error('Migration error:', error);
      throw error;
    }
  },

  async down(queryInterface, Sequelize) {
    // This migration fixes the current state, so down migration is not straightforward
    console.log('Down migration not implemented for database state fix');
  }
};
