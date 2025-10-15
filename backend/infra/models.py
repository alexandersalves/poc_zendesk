from sqlalchemy import Column, Integer, String, ForeignKey, Boolean, Text, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.ext.declarative import declarative_base


Base = declarative_base()


class Ticket(Base):
    __tablename__ = 'tickets'
    id = Column(Integer, primary_key=True, index=True)
    zendesk_id = Column(Integer, unique=True)
    subject = Column(String, unique=True)

    department_id = Column(Integer, ForeignKey('departments.id'))
    department = relationship('Department')

    category_id = Column(Integer, ForeignKey('categories.id'))
    category = relationship('Category')

    assignee_id = Column(Integer, ForeignKey('assignees.id'))
    assignee = relationship('Assignee')

    requester_id = Column(Integer, ForeignKey('requesters.id'))
    requester = relationship('Requester')

    custom_fields = Column(JSON, default=dict)
    comments = relationship('TicketComment', back_populates='ticket')


class Department(Base):
    __tablename__ = 'departments'
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True)


class Category(Base):
    __tablename__ = 'categories'
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True)
    department_id = Column(Integer, ForeignKey('departments.id'))
    department = relationship('Department')


class Assignee(Base):
    __tablename__ = 'assignees'
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True)
    email = Column(String)
    department_id = Column(Integer, ForeignKey('departments.id'))
    category_id = Column(Integer, ForeignKey('categories.id'))


class Requester(Base):
    __tablename__ = 'requesters'
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True)
    email = Column(String)
    department_id = Column(Integer, ForeignKey('departments.id'))
    category_id = Column(Integer, ForeignKey('categories.id'))
