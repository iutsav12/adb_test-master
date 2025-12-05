from django.shortcuts import render
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
import logging, os
from pymongo import MongoClient
from bson.objectid import ObjectId

# ----- MongoDB connection -----
log = logging.getLogger(__name__)

mongo_host = os.environ.get("MONGO_HOST", "mongo")
mongo_port = os.environ.get("MONGO_PORT", "27017")
mongo_uri = f"mongodb://{mongo_host}:{mongo_port}"

client = MongoClient(mongo_uri)
db = client["test_db"]


class TodoListView(APIView):
    """
    /todos endpoint:
      - GET  -> list all todos
      - POST -> create a new todo
    """

    def get(self, request):
        """
        Retrieve all todo items from MongoDB.
        Returns: JSON array of todo objects
        """
        try:
            todos_collection = db["todos"]
            cursor = todos_collection.find()

            todos_list = []
            for doc in cursor:
                todos_list.append({
                    "id": str(doc.get("_id")),
                    "description": doc.get("description", "")
                })

            return Response(todos_list, status=status.HTTP_200_OK)

        except Exception as e:
            log.exception(f"Error fetching todos: {e}")
            return Response(
                {"error": "Failed to fetch todos"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

    def post(self, request):
        """
        Create a new todo item and save to MongoDB.
        Expected JSON: { "description": "todo text" }
        Returns: Created todo object
        """
        try:
            description = (request.data.get("description") or "").strip()

            if not description:
                return Response(
                    {"error": "Description is required and cannot be empty"},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            todos_collection = db["todos"]
            todo_document = {"description": description}
            result = todos_collection.insert_one(todo_document)

            created_todo = {
                "id": str(result.inserted_id),
                "description": description,
            }

            return Response(created_todo, status=status.HTTP_201_CREATED)

        except Exception as e:
            log.exception(f"Error creating todo: {e}")
            return Response(
                {"error": "Failed to create todo"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )
